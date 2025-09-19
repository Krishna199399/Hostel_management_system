const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { Admin } = require('../models');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Helper function to generate refresh token
const generateRefreshToken = () => {
  return crypto.randomBytes(40).toString('hex');
};

// POST /api/auth/register - Register admin
router.post('/register', async (req, res) => {
  try {
    // Removed admin existence check to allow multiple registrations

    const { username, email, password, full_name } = req.body;

    // Validate input
    if (!username || !email || !password || !full_name) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Create admin
    const admin = new Admin({
      username,
      email,
      password, // Will be hashed by the pre-save hook
      full_name,
      role: 'super_admin',
      is_active: true
    });
    
    await admin.save();

    const token = jwt.sign(
      { id: admin._id, username: admin.username, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'Admin registered successfully',
      token,
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        full_name: admin.full_name,
        role: admin.role
      }
    });
  } catch (error) {
    res.status(400).json({ message: 'Error registering admin', error: error.message });
  }
});

// POST /api/auth/login - Admin login
router.post('/login', async (req, res) => {
  try {
    console.log('Login request received:', { body: req.body, headers: req.headers });
    const { username, password } = req.body;

    if (!username || !password) {
      console.log('Login failed: Missing username or password');
      return res.status(400).json({ message: 'Username and password are required' });
    }

    // Check for rate limiting based on IP address
    // This would typically be implemented with Redis or a similar solution
    // For simplicity, we're just logging it here
    console.log(`Login attempt from IP: ${req.ip}`);

    // Debug: Check if admin exists in database
    const adminExists = await Admin.findOne({ username });
    console.log('Admin exists check:', { username, exists: !!adminExists, adminId: adminExists?._id });
    
    if (adminExists) {
      console.log('Admin document:', JSON.stringify(adminExists));
    }

    console.log('Attempting to find admin by credentials:', { username });
    const admin = await Admin.findByCredentials(username, password);
    
    // Reset failed login attempts on successful login
    await admin.resetFailedLoginAttempts();
    
    // Update last login
    admin.last_login = new Date();
    
    // Generate access token (short-lived)
    const accessToken = jwt.sign(
      { id: admin._id, username: admin.username, role: admin.role },
      process.env.JWT_SECRET || 'fallback_secret_key',
      { expiresIn: '1h' } // Short expiration time for security
    );
    
    // Generate refresh token (long-lived)
    const refreshToken = generateRefreshToken();
    admin.refresh_token = refreshToken;
    admin.refresh_token_expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    
    await admin.save();

    // Set tokens as HTTP-only cookies
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
      maxAge: 60 * 60 * 1000, // 1 hour
      sameSite: 'strict' // Stronger CSRF protection
    });
    
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      sameSite: 'strict',
      path: '/api/auth/refresh' // Only sent to refresh endpoint
    });

    console.log('Login successful, setting cookies and sending response');
    
    res.json({
      message: 'Login successful',
      token: accessToken, // For backward compatibility
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        full_name: admin.full_name,
        role: admin.role,
        permissions: admin.permissions,
        profile_image: admin.profile_image
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

// POST /api/auth/refresh - Refresh access token using refresh token
router.post('/refresh', async (req, res) => {
  try {
    // Get refresh token from cookie
    const refreshToken = req.cookies.refreshToken;
    
    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token not found' });
    }
    
    // Find admin with this refresh token
    const admin = await Admin.findOne({
      refresh_token: refreshToken,
      refresh_token_expires: { $gt: new Date() }
    });
    
    if (!admin) {
      return res.status(401).json({ message: 'Invalid or expired refresh token' });
    }
    
    // Generate new access token
    const accessToken = jwt.sign(
      { id: admin._id, username: admin.username, role: admin.role },
      process.env.JWT_SECRET || 'fallback_secret_key',
      { expiresIn: '1h' }
    );
    
    // Set new access token as HTTP-only cookie
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 1000, // 1 hour
      sameSite: 'strict'
    });
    
    res.json({
      message: 'Token refreshed successfully',
      token: accessToken
    });
  } catch (error) {
    res.status(500).json({ message: 'Error refreshing token', error: error.message });
  }
});

// POST /api/auth/logout - Logout (client-side token removal)
router.post('/logout', auth, async (req, res) => {
  try {
    // Get the current admin from middleware
    const admin = req.admin;
    
    // Clear refresh token in database
    admin.refresh_token = null;
    admin.refresh_token_expires = null;
    await admin.save();
    
    // Clear cookies
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken', { path: '/api/auth/refresh' });
    
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Logout failed' });
  }
});

// GET /api/auth/me - Get current user info
router.get('/me', auth, async (req, res) => {
  try {
    // The auth middleware already fetched the admin and attached it to req.admin
    // We just need to ensure we don't return sensitive fields
    const admin = req.admin;

    res.json({
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        full_name: admin.full_name,
        role: admin.role,
        phone: admin.phone,
        permissions: admin.permissions,
        profile_image: admin.profile_image,
        last_login: admin.last_login,
        created_at: admin.createdAt,
        // Add security-related fields that might be useful for the frontend
        account_locked: admin.account_locked_until && admin.account_locked_until > new Date(),
        account_locked_until: admin.account_locked_until
      }
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ message: 'Failed to get user information' });
  }
});

// PUT /api/auth/profile - Update admin profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { full_name, email, phone } = req.body;
    const admin = req.admin;

    // Validate email format if provided
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    // Check if email is already in use by another admin
    if (email && email !== admin.email) {
      const existingAdmin = await Admin.findOne({ email });
      if (existingAdmin) {
        return res.status(400).json({ message: 'Email is already in use' });
      }
    }

    admin.full_name = full_name || admin.full_name;
    admin.email = email || admin.email;
    admin.phone = phone || admin.phone;
    
    await admin.save();

    res.json({
      message: 'Profile updated successfully',
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        full_name: admin.full_name,
        role: admin.role,
        phone: admin.phone,
        permissions: admin.permissions,
        profile_image: admin.profile_image
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

// POST /api/auth/change-password - Change password
router.post('/change-password', auth, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({ message: 'Current and new passwords are required' });
    }

    const admin = req.admin;
    
    // Verify current password
    if (!(await admin.comparePassword(current_password))) {
      // Increment failed login attempts for security
      await admin.incrementFailedLoginAttempts();
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    // Password strength validation
    if (new_password.length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters long' });
    }
    
    // Check for common password patterns
    if (/^(password|admin|123456|qwerty)/i.test(new_password)) {
      return res.status(400).json({ message: 'Password is too common or weak' });
    }

    // Reset failed login attempts since user proved identity
    await admin.resetFailedLoginAttempts();
    
    // Update password
    admin.password = new_password; // Will be hashed by the pre-save hook
    
    // Invalidate all existing sessions by clearing refresh token
    // This forces the user to log in again with the new password
    admin.refresh_token = null;
    admin.refresh_token_expires = null;
    
    await admin.save();
    
    // Clear cookies
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken', { path: '/api/auth/refresh' });

    res.json({ message: 'Password changed successfully. Please log in again with your new password.' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: 'Failed to change password' });
  }
});

// POST /api/auth/forgot-password - Send password reset email
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    
    const admin = await Admin.findOne({ email });
    
    if (!admin) {
      // Don't reveal that the email doesn't exist for security
      return res.status(200).json({ message: 'If your email is registered, you will receive a password reset link' });
    }
    
    // Generate reset token
    const resetToken = admin.generatePasswordResetToken();
    await admin.save();
    
    // In a real application, you would send an email with the reset link
    // For this example, we'll just return the token in the response
    console.log(`Password reset token for ${email}: ${resetToken}`);
    
    res.status(200).json({
      message: 'If your email is registered, you will receive a password reset link',
      // In production, don't include the token in the response
      // Only for development/testing purposes
      resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined
    });
  } catch (error) {
    res.status(500).json({ message: 'Error requesting password reset', error: error.message });
  }
});

// GET /api/auth/reset-password/:token - Verify reset token validity
router.get('/reset-password/:token', async (req, res) => {
  try {
    const { token } = req.params;
    
    if (!token) {
      return res.status(400).json({ message: 'Token is required' });
    }
    
    // Hash the token to compare with the stored hashed token
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');
    
    // Find admin with this token and check if token is still valid
    const admin = await Admin.findOne({
      password_reset_token: hashedToken,
      password_reset_expires: { $gt: Date.now() }
    });
    
    if (!admin) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }
    
    res.status(200).json({ message: 'Token is valid', email: admin.email });
  } catch (error) {
    res.status(500).json({ message: 'Error verifying token', error: error.message });
  }
});

// POST /api/auth/reset-password/:token - Reset password with token
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { password } = req.body;
    const { token } = req.params;
    
    if (!password || !token) {
      return res.status(400).json({ message: 'Password and token are required' });
    }
    
    // Validate password strength
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long' });
    }
    
    // Check for common password patterns
    if (/^(password|admin|123456|qwerty)/i.test(password)) {
      return res.status(400).json({ message: 'Password is too common or weak' });
    }
    
    // Hash the token to compare with the stored hashed token
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');
    
    // Find admin with this token and check if token is still valid
    const admin = await Admin.findOne({
      password_reset_token: hashedToken,
      password_reset_expires: { $gt: Date.now() }
    });
    
    if (!admin) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }
    
    // Update password and clear reset token fields
    admin.password = password; // Will be hashed by the pre-save hook
    admin.password_reset_token = undefined;
    admin.password_reset_expires = undefined;
    
    // Reset failed login attempts
    admin.failed_login_attempts = 0;
    admin.account_locked_until = undefined;
    
    await admin.save();
    
    res.status(200).json({ message: 'Password reset successful' });
  } catch (error) {
    res.status(500).json({ message: 'Error resetting password', error: error.message });
  }
});

module.exports = router;
