const mongoose = require('mongoose');
const { Room } = require('../models');

// Load environment variables
require('dotenv').config();

const checkAndAddRooms = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Check existing rooms
    const existingRooms = await Room.find({});
    console.log(`Found ${existingRooms.length} existing rooms`);

    if (existingRooms.length === 0) {
      console.log('No rooms found. Adding sample rooms...');
      
      // Create sample rooms
      const sampleRooms = [
        {
          room_number: '101',
          floor: 1,
          room_type: 'double',
          capacity: 2,
          current_occupancy: 0,
          status: 'available',
          amenities: ['wifi', 'ac', 'study_table'],
          description: 'Comfortable double room with AC'
        },
        {
          room_number: '102',
          floor: 1,
          room_type: 'double',
          capacity: 2,
          current_occupancy: 1,
          status: 'available',
          amenities: ['wifi', 'ac', 'study_table'],
          description: 'Comfortable double room with AC'
        },
        {
          room_number: '103',
          floor: 1,
          room_type: 'triple',
          capacity: 3,
          current_occupancy: 0,
          status: 'available',
          amenities: ['wifi', 'fan', 'study_table'],
          description: 'Spacious triple room'
        },
        {
          room_number: '201',
          floor: 2,
          room_type: 'single',
          capacity: 1,
          current_occupancy: 0,
          status: 'available',
          amenities: ['wifi', 'ac', 'study_table', 'wardrobe'],
          description: 'Private single room with AC'
        },
        {
          room_number: '202',
          floor: 2,
          room_type: 'quad',
          capacity: 4,
          current_occupancy: 2,
          status: 'available',
          amenities: ['wifi', 'fan', 'study_table'],
          description: 'Large quad room'
        }
      ];

      await Room.insertMany(sampleRooms);
      console.log('Sample rooms added successfully!');
    } else {
      console.log('Rooms already exist:');
      existingRooms.forEach(room => {
        console.log(`- Room ${room.room_number} (Floor ${room.floor}, ${room.room_type}, ${room.current_occupancy}/${room.capacity} occupied, ${room.status})`);
      });
    }

    // Close connection
    await mongoose.connection.close();
    console.log('Database connection closed');

  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

// Run the script
checkAndAddRooms();
