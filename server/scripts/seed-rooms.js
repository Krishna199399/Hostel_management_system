const mongoose = require('mongoose');
const { Room } = require('../models');
require('dotenv').config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hostelmanager', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Sample room data
const sampleRooms = [
  // Block A - Boys Hostel
  { room_number: 'A101', floor: 1, room_type: 'single', capacity: 1, current_occupancy: 0, status: 'available', amenities: ['WiFi', 'AC', 'Study Table', 'Wardrobe'] },
  { room_number: 'A102', floor: 1, room_type: 'double', capacity: 2, current_occupancy: 1, status: 'occupied', amenities: ['WiFi', 'Fan', 'Study Tables', 'Wardrobes'] },
  { room_number: 'A103', floor: 1, room_type: 'double', capacity: 2, current_occupancy: 0, status: 'available', amenities: ['WiFi', 'AC', 'Study Tables', 'Wardrobes'] },
  { room_number: 'A104', floor: 1, room_type: 'triple', capacity: 3, current_occupancy: 2, status: 'occupied', amenities: ['WiFi', 'Fan', 'Study Tables', 'Wardrobes'] },
  { room_number: 'A201', floor: 2, room_type: 'single', capacity: 1, current_occupancy: 0, status: 'available', amenities: ['WiFi', 'AC', 'Study Table', 'Wardrobe', 'Balcony'] },
  { room_number: 'A202', floor: 2, room_type: 'double', capacity: 2, current_occupancy: 0, status: 'available', amenities: ['WiFi', 'AC', 'Study Tables', 'Wardrobes'] },
  { room_number: 'A203', floor: 2, room_type: 'single', capacity: 1, current_occupancy: 1, status: 'occupied', amenities: ['WiFi', 'AC', 'Study Table', 'Wardrobe'] },
  
  // Block B - Boys Hostel
  { room_number: 'B101', floor: 1, room_type: 'double', capacity: 2, current_occupancy: 0, status: 'available', amenities: ['WiFi', 'Fan', 'Study Tables', 'Wardrobes'] },
  { room_number: 'B102', floor: 1, room_type: 'triple', capacity: 3, current_occupancy: 1, status: 'occupied', amenities: ['WiFi', 'Fan', 'Study Tables', 'Wardrobes'] },
  { room_number: 'B103', floor: 1, room_type: 'double', capacity: 2, current_occupancy: 2, status: 'occupied', amenities: ['WiFi', 'AC', 'Study Tables', 'Wardrobes'] },
  { room_number: 'B201', floor: 2, room_type: 'single', capacity: 1, current_occupancy: 0, status: 'available', amenities: ['WiFi', 'AC', 'Study Table', 'Wardrobe'] },
  { room_number: 'B202', floor: 2, room_type: 'double', capacity: 2, current_occupancy: 0, status: 'available', amenities: ['WiFi', 'AC', 'Study Tables', 'Wardrobes', 'Balcony'] },
  
  // Block C - Girls Hostel
  { room_number: 'C101', floor: 1, room_type: 'single', capacity: 1, current_occupancy: 0, status: 'available', amenities: ['WiFi', 'AC', 'Study Table', 'Wardrobe', 'Attached Bathroom'] },
  { room_number: 'C102', floor: 1, room_type: 'double', capacity: 2, current_occupancy: 1, status: 'occupied', amenities: ['WiFi', 'AC', 'Study Tables', 'Wardrobes'] },
  { room_number: 'C103', floor: 1, room_type: 'double', capacity: 2, current_occupancy: 0, status: 'available', amenities: ['WiFi', 'Fan', 'Study Tables', 'Wardrobes'] },
  { room_number: 'C201', floor: 2, room_type: 'single', capacity: 1, current_occupancy: 0, status: 'available', amenities: ['WiFi', 'AC', 'Study Table', 'Wardrobe', 'Balcony'] },
  { room_number: 'C202', floor: 2, room_type: 'triple', capacity: 3, current_occupancy: 2, status: 'occupied', amenities: ['WiFi', 'Fan', 'Study Tables', 'Wardrobes'] },
  
  // Block D - Girls Hostel
  { room_number: 'D101', floor: 1, room_type: 'double', capacity: 2, current_occupancy: 0, status: 'available', amenities: ['WiFi', 'AC', 'Study Tables', 'Wardrobes'] },
  { room_number: 'D102', floor: 1, room_type: 'single', capacity: 1, current_occupancy: 0, status: 'available', amenities: ['WiFi', 'AC', 'Study Table', 'Wardrobe'] },
  { room_number: 'D103', floor: 1, room_type: 'double', capacity: 2, current_occupancy: 1, status: 'occupied', amenities: ['WiFi', 'Fan', 'Study Tables', 'Wardrobes'] },
  
  // Some maintenance rooms
  { room_number: 'A105', floor: 1, room_type: 'single', capacity: 1, current_occupancy: 0, status: 'maintenance', amenities: ['WiFi', 'AC', 'Study Table', 'Wardrobe'] },
  { room_number: 'B301', floor: 3, room_type: 'double', capacity: 2, current_occupancy: 0, status: 'maintenance', amenities: ['WiFi', 'Fan', 'Study Tables', 'Wardrobes'] },
];

// Seed function
const seedRooms = async () => {
  try {
    console.log('Starting room seeding...');
    
    // Clear existing rooms (optional)
    const existingCount = await Room.countDocuments();
    if (existingCount > 0) {
      console.log(`Found ${existingCount} existing rooms. Skipping seed to avoid duplicates.`);
      console.log('If you want to reseed, please clear the rooms collection first.');
      return;
    }
    
    // Insert sample rooms
    const insertedRooms = await Room.insertMany(sampleRooms);
    console.log(`Successfully seeded ${insertedRooms.length} rooms:`);
    
    // Show summary
    const summary = await Room.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    
    console.log('\nRoom summary by status:');
    summary.forEach(item => {
      console.log(`- ${item._id}: ${item.count} rooms`);
    });
    
    const typesSummary = await Room.aggregate([
      { $group: { _id: '$room_type', count: { $sum: 1 } } }
    ]);
    
    console.log('\nRoom summary by type:');
    typesSummary.forEach(item => {
      console.log(`- ${item._id}: ${item.count} rooms`);
    });
    
    console.log('\nRoom seeding completed successfully!');
    
  } catch (error) {
    console.error('Error seeding rooms:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Run the seed function
const main = async () => {
  await connectDB();
  await seedRooms();
};

main().catch(console.error);
