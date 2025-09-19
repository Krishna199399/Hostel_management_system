/**
 * Script to create the first admin user
 * Run with: node scripts/create-admin.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const { Admin } = require('../models');
const { connectDB } = require('../config/database');

async function createAdmin() {
  try {
    // Connect to the database
    await connectDB();
    
    // Check if any admin exists
    const adminCount = await Admin.countDocuments();
    if (adminCount > 0) {
      console.log('Admin already exists. No need to create a new one.');
      process.exit(0);
    }

    // Create the first admin
    const admin = new Admin({
      username: 'admin',
      email: 'admin@hostelmanager.com',
      password: 'admin123',
      full_name: 'System Administrator',
      role: 'super_admin',
      is_active: true
    });
    
    await admin.save();

    console.log('Admin created successfully:');
    console.log(`Username: ${admin.username}`);
    console.log(`Email: ${admin.email}`);
    console.log(`Password: admin123`);
    console.log('\nPlease use these credentials to log in.');
  } catch (error) {
    console.error('Error creating admin:', error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
}

// Run the function
createAdmin();