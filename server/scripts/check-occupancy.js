const mongoose = require('mongoose');
const { Room, Student } = require('../models');

// Load environment variables
require('dotenv').config();

const checkOccupancy = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Check rooms
    const rooms = await Room.find({});
    console.log(`\n=== ROOMS ANALYSIS ===`);
    console.log(`Total rooms: ${rooms.length}`);
    
    if (rooms.length === 0) {
      console.log('No rooms found! Adding sample rooms...');
      
      // Create sample rooms with some occupancy
      const sampleRooms = [
        {
          room_number: '101',
          floor: 1,
          room_type: 'double',
          capacity: 2,
          current_occupancy: 1,
          status: 'available',
          amenities: ['wifi', 'ac', 'study_table'],
          description: 'Comfortable double room with AC'
        },
        {
          room_number: '102',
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
          current_occupancy: 1,
          status: 'occupied',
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
        },
        {
          room_number: '203',
          floor: 2,
          room_type: 'double',
          capacity: 2,
          current_occupancy: 2,
          status: 'occupied',
          amenities: ['wifi', 'ac', 'study_table'],
          description: 'Full double room'
        }
      ];

      await Room.insertMany(sampleRooms);
      console.log('Sample rooms added!');
      
      // Refresh rooms data
      const newRooms = await Room.find({});
      rooms.push(...newRooms);
    }
    
    // Analyze current occupancy
    let totalCapacity = 0;
    let totalOccupied = 0;
    let occupiedRoomCount = 0;
    let availableRoomCount = 0;
    let maintenanceRoomCount = 0;
    
    console.log('\n=== ROOM DETAILS ===');
    rooms.forEach(room => {
      totalCapacity += room.capacity;
      totalOccupied += room.current_occupancy;
      
      if (room.current_occupancy > 0) {
        occupiedRoomCount++;
      }
      if (room.current_occupancy < room.capacity && room.status !== 'maintenance') {
        availableRoomCount++;
      }
      if (room.status === 'maintenance') {
        maintenanceRoomCount++;
      }
      
      console.log(`Room ${room.room_number}: ${room.current_occupancy}/${room.capacity} (${room.status})`);
    });
    
    console.log('\n=== STATISTICS ===');
    console.log(`Total Capacity: ${totalCapacity} beds`);
    console.log(`Total Occupied: ${totalOccupied} beds`);
    console.log(`Rooms with occupants: ${occupiedRoomCount}`);
    console.log(`Available rooms (with space): ${availableRoomCount}`);
    console.log(`Maintenance rooms: ${maintenanceRoomCount}`);
    console.log(`Overall occupancy rate: ${totalCapacity > 0 ? Math.round((totalOccupied / totalCapacity) * 100) : 0}%`);

    // Check students
    const students = await Student.find({});
    console.log(`\nTotal students: ${students.length}`);
    
    // Close connection
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');

  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

// Run the script
checkOccupancy();
