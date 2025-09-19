const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const { Student, Room } = require('../models');
const { connectDB } = require('../config/database');

const createTestOccupancy = async () => {
  try {
    await connectDB();
    console.log('Database connected successfully');
    
    console.log('\n=== CREATING TEST DATA FOR ROOM OCCUPANCY ===\n');
    
    // Create a few more rooms if needed
    const roomCount = await Room.countDocuments();
    if (roomCount < 5) {
      console.log('Creating additional test rooms...');
      
      const testRooms = [
        {
          room_number: 'A-2',
          floor: 1,
          room_type: 'double',
          capacity: 2,
          current_occupancy: 0,
          amenities: ['bed', 'desk', 'chair', 'wardrobe', 'fan'],
          status: 'available',
          description: 'Double room on first floor'
        },
        {
          room_number: 'A-3',
          floor: 1,
          room_type: 'triple',
          capacity: 3,
          current_occupancy: 0,
          amenities: ['bed', 'desk', 'chair', 'wardrobe', 'fan', 'ac'],
          status: 'available',
          description: 'Triple room with AC'
        },
        {
          room_number: 'B-1',
          floor: 2,
          room_type: 'single',
          capacity: 1,
          current_occupancy: 0,
          amenities: ['bed', 'desk', 'chair', 'wardrobe'],
          status: 'available',
          description: 'Single room on second floor'
        },
        {
          room_number: 'B-2',
          floor: 2,
          room_type: 'double',
          capacity: 2,
          current_occupancy: 0,
          amenities: ['bed', 'desk', 'chair', 'wardrobe', 'fan'],
          status: 'available',
          description: 'Double room with fan'
        }
      ];
      
      for (const roomData of testRooms) {
        const existingRoom = await Room.findOne({ room_number: roomData.room_number });
        if (!existingRoom) {
          await Room.create(roomData);
          console.log(`✅ Created room ${roomData.room_number}`);
        }
      }
    }
    
    // Create additional test students with room assignments
    const studentCount = await Student.countDocuments();
    if (studentCount < 8) {
      console.log('\\nCreating additional test students...');
      
      const availableRooms = await Room.find({ 
        $expr: { $lt: ['$current_occupancy', '$capacity'] }
      }).limit(4);
      
      const testStudents = [
        {
          student_id: 'STU003',
          name: 'Rajesh Kumar',
          email: 'rajesh.kumar@example.com',
          phone: '+91-9876543210',
          gender: 'male',
          course: 'Computer Science',
          year_of_study: 2,
          status: 'active'
        },
        {
          student_id: 'STU004',
          name: 'Priya Singh',
          email: 'priya.singh@example.com',
          phone: '+91-9876543211',
          gender: 'female',
          course: 'Electronics',
          year_of_study: 1,
          status: 'active'
        },
        {
          student_id: 'STU005',
          name: 'Amit Sharma',
          email: 'amit.sharma@example.com',
          phone: '+91-9876543212',
          gender: 'male',
          course: 'Mechanical Engineering',
          year_of_study: 3,
          status: 'active'
        },
        {
          student_id: 'STU006',
          name: 'Sneha Patel',
          email: 'sneha.patel@example.com',
          phone: '+91-9876543213',
          gender: 'female',
          course: 'Civil Engineering',
          year_of_study: 2,
          status: 'active'
        },
        {
          student_id: 'STU007',
          name: 'Vikram Reddy',
          email: 'vikram.reddy@example.com',
          phone: '+91-9876543214',
          gender: 'male',
          course: 'Computer Science',
          year_of_study: 1,
          status: 'active'
        }
      ];
      
      let roomIndex = 0;
      for (const studentData of testStudents) {
        const existingStudent = await Student.findOne({ student_id: studentData.student_id });
        if (!existingStudent && roomIndex < availableRooms.length) {
          const assignedRoom = availableRooms[roomIndex];
          
          // Assign room to student
          studentData.room = assignedRoom._id;
          studentData.check_in_date = new Date();
          studentData.check_out_date = new Date(new Date().setFullYear(new Date().getFullYear() + 1));
          
          // Create student
          await Student.create(studentData);
          
          // Update room occupancy
          await Room.findByIdAndUpdate(assignedRoom._id, {
            $inc: { current_occupancy: 1 },
            status: assignedRoom.current_occupancy + 1 >= assignedRoom.capacity ? 'occupied' : 'occupied'
          });
          
          console.log(`✅ Created student ${studentData.name} assigned to room ${assignedRoom.room_number}`);
          
          // Move to next room if current one is full
          if (assignedRoom.current_occupancy + 1 >= assignedRoom.capacity) {
            roomIndex++;
          }
        }
      }
    }
    
    // Create one fully occupied room
    console.log('\\nEnsuring we have at least one fully occupied room...');
    const roomToFill = await Room.findOne({ 
      $expr: { $lt: ['$current_occupancy', '$capacity'] },
      capacity: { $lte: 2 } // Find a small capacity room to fill
    });
    
    if (roomToFill && roomToFill.capacity > roomToFill.current_occupancy) {
      const studentsNeeded = roomToFill.capacity - roomToFill.current_occupancy;
      
      for (let i = 0; i < studentsNeeded; i++) {
        const studentId = `FILL${Date.now()}${i}`;
        const fillStudent = {
          student_id: studentId,
          name: `Fill Student ${i + 1}`,
          email: `fill${i}@example.com`,
          phone: `+91-99999999${i.toString().padStart(2, '0')}`,
          gender: i % 2 === 0 ? 'male' : 'female',
          course: 'General Studies',
          year_of_study: 1,
          room: roomToFill._id,
          status: 'active',
          check_in_date: new Date()
        };
        
        await Student.create(fillStudent);
        await Room.findByIdAndUpdate(roomToFill._id, {
          $inc: { current_occupancy: 1 }
        });
      }
      
      // Update room status to fully occupied
      await Room.findByIdAndUpdate(roomToFill._id, {
        status: 'occupied'
      });
      
      console.log(`✅ Filled room ${roomToFill.room_number} to full capacity`);
    }
    
    // Display final summary
    console.log('\\n=== FINAL OCCUPANCY SUMMARY ===');
    
    const finalRooms = await Room.find({}).sort({ room_number: 1 });
    let occupiedCount = 0;
    
    for (const room of finalRooms) {
      const students = await Student.find({ room: room._id }).select('name student_id');
      const status = room.current_occupancy >= room.capacity ? '🔴 FULL' : 
                    room.current_occupancy > 0 ? '🟡 PARTIAL' : '🟢 EMPTY';
      
      console.log(`${status} Room ${room.room_number}: ${room.current_occupancy}/${room.capacity}`);
      if (students.length > 0) {
        students.forEach(s => console.log(`    └─ ${s.name} (${s.student_id})`));
      }
      
      if (room.current_occupancy > 0) {
        occupiedCount++;
      }
    }
    
    console.log(`\\nTotal occupied rooms: ${occupiedCount}`);
    console.log('\\n✅ Test data creation complete!');
    console.log('\\nYou should now be able to see occupied rooms in your application.');
    
    process.exit(0);
    
  } catch (error) {
    console.error('Error creating test occupancy data:', error);
    process.exit(1);
  }
};

// Run the script
createTestOccupancy();
