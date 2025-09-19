const jwt = require('jsonwebtoken');
const { Admin } = require('../models');

const auth = async (req, res, next) => {
  try {
    // Get token from cookies first (new system)
    let token = req.cookies?.accessToken;
    
    // If no token in cookies, check Authorization header (legacy support)
    if (!token) {
      token = req.header('Authorization')?.replace('Bearer ', '');
      
      // For backward compatibility, also check the old cookie name
      if (!token && req.cookies?.authToken) {
        token = req.cookies.authToken;
      }
    }

    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key');
    const admin = await Admin.findById(decoded.id).select('-password');

    if (!admin) {
      return res.status(401).json({ message: 'User not found' });
    }
    
    // Check if account is locked
    if (admin.account_locked_until && admin.account_locked_until > new Date()) {
      return res.status(403).json({ 
        message: 'Account locked due to too many failed login attempts',
        lockedUntil: admin.account_locked_until
      });
    }
    
    // Check if user is active
    if (admin.is_active === false) {
      return res.status(403).json({ message: 'Account is inactive' });
    }

    req.admin = admin;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error.message);
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const authorize = (permissions = []) => {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({ message: 'Access denied.' });
    }

    // Super admin has all permissions
    if (req.admin.role === 'super_admin') {
      return next();
    }

    // Check specific permissions
    const hasPermission = permissions.every(permission => {
      const [resource, action] = permission.split('.');
      return req.admin.permissions[resource] && req.admin.permissions[resource][action];
    });

    if (!hasPermission) {
      return res.status(403).json({ message: 'Insufficient permissions.' });
    }

    next();
  };
};

module.exports = { auth, authorize };
