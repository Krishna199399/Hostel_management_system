/**
 * Script to reset the admin password
 * Run with: node scripts/reset-admin.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const { Admin } = require('../models');
const { connectDB } = require('../config/database');

async function resetAdminPassword() {
  try {
    // Connect to the database
    await connectDB();
    
    // Find the admin user
    const admin = await Admin.findOne({
      username: 'admin'
    });

    if (!admin) {
      console.log('Admin user not found. Creating a new admin user...');
      
      // Create a new admin user
      const newAdmin = new Admin({
        username: 'admin',
        email: 'admin@hostelmanager.com',
        password: 'admin123',
        full_name: 'System Administrator',
        role: 'super_admin',
        is_active: true
      });
      
      await newAdmin.save();

      console.log('New admin created successfully:');
      console.log(`Username: ${newAdmin.username}`);
      console.log(`Email: ${newAdmin.email}`);
      console.log(`Password: admin123`);
    } else {
      // Reset the password
      admin.password = 'admin123';
      await admin.save();

      console.log('Admin password reset successfully:');
      console.log(`Username: ${admin.username}`);
      console.log(`Email: ${admin.email}`);
      console.log(`Password: admin123`);
    }

    console.log('\nPlease use these credentials to log in.');
  } catch (error) {
    console.error('Error resetting admin password:', error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
}

// Run the function
resetAdminPassword();