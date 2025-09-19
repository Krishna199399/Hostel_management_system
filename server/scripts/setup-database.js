const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const { MongoMemoryServer } = require('mongodb-memory-server');

// Import models
const { Admin, Student, Room } = require('../models');

// Connect to MongoDB - use the shared connection from database.js
const { connectDB } = require('../config/database');


// Create default admin
const createDefaultAdmin = async () => {
  try {
    // Check if admin already exists
    const adminExists = await Admin.findOne({ username: 'admin' });
    
    if (adminExists) {
      console.log('Default admin already exists');
      return;
    }
    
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
    console.log('Default admin created successfully');
  } catch (error) {
    console.error('Error creating default admin:', error);
  }
};

// Create sample rooms
const createSampleRooms = async () => {
  try {
    // Check if rooms already exist
    const roomCount = await Room.countDocuments();
    
    if (roomCount > 0) {
      console.log('Sample rooms already exist');
      return;
    }
    
    // Create rooms for each floor and block
    const blocks = ['A', 'B', 'C'];
    const floors = [1, 2, 3];
    const roomsPerFloor = 10;
    
    const roomsToCreate = [];
    
    for (const block of blocks) {
      for (const floor of floors) {
        for (let room = 1; room <= roomsPerFloor; room++) {
          const roomNumber = `${block}${floor}${room.toString().padStart(2, '0')}`;
          
          roomsToCreate.push({
            room_number: roomNumber,
            floor: floor,
            room_type: room % 4 === 0 ? 'single' : room % 3 === 0 ? 'triple' : 'double',
            capacity: room % 4 === 0 ? 1 : room % 3 === 0 ? 3 : 2,
            current_occupancy: 0,
            amenities: ['bed', 'desk', 'chair', 'wardrobe', 'fan'],
            status: 'available',
            description: `Room ${roomNumber} in Block ${block} on Floor ${floor}`
          });
        }
      }
    }
    
    await Room.insertMany(roomsToCreate);
    console.log(`${roomsToCreate.length} sample rooms created successfully`);
  } catch (error) {
    console.error('Error creating sample rooms:', error);
  }
};

// Create sample students
const createSampleStudents = async () => {
  try {
    // Check if students already exist
    const studentCount = await Student.countDocuments();
    
    if (studentCount > 0) {
      console.log('Sample students already exist');
      return;
    }
    
    // Get available rooms
    const availableRooms = await Room.find({ status: 'available' }).limit(20);
    
    if (availableRooms.length === 0) {
      console.log('No available rooms found');
      return;
    }
    
    const departments = ['Computer Science', 'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Business Administration'];
    const genders = ['male', 'female'];
    
    const studentsToCreate = [];
    
    // Create 20 sample students
    for (let i = 1; i <= 20; i++) {
      const studentId = `STU${i.toString().padStart(4, '0')}`;
      const gender = genders[Math.floor(Math.random() * genders.length)];
      const department = departments[Math.floor(Math.random() * departments.length)];
      
      // Assign a room
      const room = availableRooms[i % availableRooms.length];
      
      studentsToCreate.push({
        student_id: studentId,
        name: `Student ${i}`,
        email: `student${i}@example.com`,
        phone: `+1234567${i.toString().padStart(4, '0')}`,
        date_of_birth: new Date(1995 + (i % 10), (i % 12), (i % 28) + 1),
        gender: gender,
        address: `${i} University Avenue, Campus`,
        emergency_contact_name: `Parent ${i}`,
        emergency_contact_phone: `+9876543${i.toString().padStart(4, '0')}`,
        course: department,
        year_of_study: (i % 4) + 1,
        room_id: room._id,
        room_number: room.room_number,
        check_in_date: new Date(),
        check_out_date: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
        status: i % 5 === 0 ? 'inactive' : 'active',
        guardian_name: `Guardian ${i}`,
        guardian_contact: `+5555555${i.toString().padStart(4, '0')}`,
        medical_info: i % 3 === 0 ? 'Allergic to peanuts' : ''
      });
      
      // Update room occupancy
      await Room.findByIdAndUpdate(room._id, {
        $inc: { current_occupancy: 1 },
        $set: { status: room.current_occupancy + 1 >= room.capacity ? 'occupied' : 'available' }
      });
    }
    
    await Student.insertMany(studentsToCreate);
    console.log(`${studentsToCreate.length} sample students created successfully`);
  } catch (error) {
    console.error('Error creating sample students:', error);
  }
};

// Main setup function
const setupDatabase = async () => {
  const connected = await connectDB();
  
  if (!connected) {
    console.error('Failed to connect to database. Setup aborted.');
    process.exit(1);
  }
  
  await createDefaultAdmin();
  await createSampleRooms();
  await createSampleStudents();
  
  console.log('Database setup completed successfully');
  process.exit(0);
};

// Run setup
setupDatabase();