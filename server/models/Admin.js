const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const AdminSchema = new Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 50
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  full_name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['super_admin', 'admin', 'staff'],
    default: 'admin'
  },
  phone: {
    type: String,
    trim: true
  },
  is_active: {
    type: Boolean,
    default: true
  },
  last_login: {
    type: Date
  },
  profile_image: {
    type: String
  },
  refresh_token: {
    type: String
  },
  refresh_token_expires: {
    type: Date
  },
  failed_login_attempts: {
    type: Number,
    default: 0
  },
  account_locked_until: {
    type: Date
  },
  password_reset_token: {
    type: String
  },
  password_reset_expires: {
    type: Date
  },
  permissions: {
    type: Object,
    default: {
      students: { read: true, write: true, delete: false },
      rooms: { read: true, write: true, delete: false },
      reports: { read: true, write: false, delete: false },
      settings: { read: false, write: false, delete: false }
    }
  }
}, {
  timestamps: true
});

// Create indexes
// Not creating duplicate indexes for fields with unique: true
// AdminSchema.index({ username: 1 }); // Already indexed by unique: true
// AdminSchema.index({ email: 1 }); // Already indexed by unique: true
AdminSchema.index({ role: 1 });

// Hash password before saving
AdminSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
AdminSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to generate password reset token
AdminSchema.methods.generatePasswordResetToken = function() {
  // Generate a random token
  const resetToken = crypto.randomBytes(32).toString('hex');
  
  // Hash the token and set it to the password reset token field
  this.password_reset_token = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
    
  // Set the token expiry time (1 hour from now)
  this.password_reset_expires = Date.now() + 3600000;
  
  return resetToken;
};

// Method to check if account is locked
AdminSchema.methods.isAccountLocked = function() {
  return this.account_locked_until && this.account_locked_until > new Date();
};

// Method to increment failed login attempts
AdminSchema.methods.incrementFailedLoginAttempts = async function() {
  this.failed_login_attempts += 1;
  
  // Lock account after 5 failed attempts for 30 minutes
  if (this.failed_login_attempts >= 5) {
    this.account_locked_until = new Date(Date.now() + 30 * 60 * 1000);
  }
  
  await this.save();
};

// Method to reset failed login attempts
AdminSchema.methods.resetFailedLoginAttempts = async function() {
  this.failed_login_attempts = 0;
  this.account_locked_until = undefined;
  await this.save();
};

// Static method to find admin by credentials
AdminSchema.statics.findByCredentials = async function(username, password) {
  console.log('Finding admin by username:', username);
  const admin = await this.findOne({ username, is_active: true });
  if (!admin) {
    console.log('Admin not found with username:', username);
    throw new Error('Invalid credentials');
  }
  
  // Check if account is locked
  if (admin.isAccountLocked()) {
    const lockTime = Math.ceil((admin.account_locked_until - new Date()) / 60000);
    throw new Error(`Account is locked due to too many failed attempts. Try again in ${lockTime} minutes.`);
  }
  
  console.log('Admin found, comparing password');
  const isMatch = await admin.comparePassword(password);
  if (!isMatch) {
    console.log('Password does not match for admin:', username);
    
    // Increment failed login attempts
    await admin.incrementFailedLoginAttempts();
    
    // Check if account is now locked after incrementing
    if (admin.isAccountLocked()) {
      throw new Error('Account locked due to too many failed attempts. Try again later.');
    }
    throw new Error('Invalid credentials');
  }
  
  console.log('Authentication successful for admin:', username);
  return admin;
};

module.exports = mongoose.model('Admin', AdminSchema);
