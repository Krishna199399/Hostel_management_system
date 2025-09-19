const mongoose = require('mongoose');
require('dotenv').config();
const { Admin } = require('../models');
const { connectDB, closeDatabase } = require('../config/database');

const createDefaultAdmin = async () => {
  try {
    // Connect to MongoDB using the database configuration
    await connectDB();
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ username: 'admin' });
    
    if (existingAdmin) {
      console.log('Default admin already exists');
      // Update password for existing admin
      existingAdmin.password = 'admin123';
      await existingAdmin.save();
      console.log('Default admin password reset to "admin123"');
    } else {
      // Create new admin
      const admin = new Admin({
        username: 'admin',
        email: 'admin@hostelmanager.com',
        password: 'admin123', // Will be hashed by the pre-save hook
        full_name: 'System Administrator',
        role: 'super_admin',
        is_active: true
      });
      
      await admin.save();
      console.log('Default admin created with username: "admin" and password: "admin123"');
    }

    // Disconnect from MongoDB
    await closeDatabase();
    console.log('Disconnected from MongoDB');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating default admin:', error);
    process.exit(1);
  }
};

createDefaultAdmin();