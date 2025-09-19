const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const { Admin, Student, Room } = require('../models');
const { connectDB } = require('../config/database');

const seedData = async () => {
  try {
    await connectDB();
    console.log('Database connected successfully');
    
    // Check if data already exists
    const roomCount = await Room.countDocuments();
    const studentCount = await Student.countDocuments();
    
    console.log(`Current data: ${roomCount} rooms, ${studentCount} students`);
    
    if (roomCount === 0) {
      console.log('No rooms found. Run setup-database.js first to create sample data.');
    } else {
      console.log('Sample data already exists. Database is ready!');
    }
    
    // Show some statistics
    const availableRooms = await Room.countDocuments({ 
      $expr: { $lt: ['$current_occupancy', '$capacity'] },
      status: { $ne: 'maintenance' }
    });
    
    const occupiedRooms = await Room.countDocuments({ 
      $expr: { $gte: ['$current_occupancy', '$capacity'] }
    });
    
    console.log(`\nRoom Statistics:`);
    console.log(`- Total rooms: ${roomCount}`);
    console.log(`- Available rooms: ${availableRooms}`);
    console.log(`- Fully occupied rooms: ${occupiedRooms}`);
    console.log(`- Total students: ${studentCount}`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
