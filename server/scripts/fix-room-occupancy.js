const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const { Student, Room } = require('../models');
const { connectDB } = require('../config/database');

const fixRoomOccupancy = async () => {
  try {
    await connectDB();
    console.log('Database connected successfully');
    
    console.log('\n=== DIAGNOSING ROOM OCCUPANCY ISSUES ===\n');
    
    // 1. Check current room and student data
    const totalRooms = await Room.countDocuments();
    const totalStudents = await Student.countDocuments();
    const studentsWithRooms = await Student.countDocuments({ room: { $ne: null } });
    
    console.log('Current Data:');
    console.log(`- Total rooms: ${totalRooms}`);
    console.log(`- Total students: ${totalStudents}`);
    console.log(`- Students with rooms: ${studentsWithRooms}`);
    
    // 2. Check room occupancy inconsistencies
    console.log('\n=== CHECKING ROOM OCCUPANCY INCONSISTENCIES ===');
    
    const rooms = await Room.find({});
    const roomIssues = [];
    
    for (const room of rooms) {
      // Count actual students in this room
      const actualStudentCount = await Student.countDocuments({ 
        room: room._id,
        status: { $ne: 'inactive' }  // Only count active students
      });
      
      if (room.current_occupancy !== actualStudentCount) {
        roomIssues.push({
          room_number: room.room_number,
          stored_occupancy: room.current_occupancy,
          actual_occupancy: actualStudentCount,
          capacity: room.capacity,
          status: room.status
        });
        
        console.log(`❌ Room ${room.room_number}:`);
        console.log(`   Stored occupancy: ${room.current_occupancy}`);
        console.log(`   Actual students: ${actualStudentCount}`);
        console.log(`   Capacity: ${room.capacity}`);
        console.log(`   Status: ${room.status}`);
      }
    }
    
    if (roomIssues.length === 0) {
      console.log('✅ All room occupancies are correct!');
    } else {
      console.log(`Found ${roomIssues.length} rooms with occupancy issues.`);
    }
    
    // 3. Fix occupancy issues
    if (roomIssues.length > 0) {
      console.log('\n=== FIXING ROOM OCCUPANCY ISSUES ===');
      
      for (const issue of roomIssues) {
        const room = await Room.findOne({ room_number: issue.room_number });
        if (room) {
          // Update occupancy and status
          const newStatus = issue.actual_occupancy >= room.capacity ? 'occupied' : 
                           issue.actual_occupancy === 0 ? 'available' : 'occupied';
          
          await Room.findByIdAndUpdate(room._id, {
            current_occupancy: issue.actual_occupancy,
            status: newStatus
          });
          
          console.log(`✅ Fixed Room ${issue.room_number}: ${issue.stored_occupancy} → ${issue.actual_occupancy}`);
        }
      }
    }
    
    // 4. Check for students without proper room references
    console.log('\n=== CHECKING STUDENT-ROOM REFERENCE CONSISTENCY ===');
    
    const studentsWithInvalidRooms = await Student.find({ 
      room: { $ne: null }
    }).populate('room');
    
    const studentIssues = [];
    
    for (const student of studentsWithInvalidRooms) {
      if (!student.room) {
        studentIssues.push({
          student_id: student.student_id,
          name: student.name,
          room_id: student.room
        });
      }
    }
    
    if (studentIssues.length > 0) {
      console.log(`Found ${studentIssues.length} students with invalid room references:`);
      for (const issue of studentIssues) {
        console.log(`- ${issue.name} (${issue.student_id}) has invalid room ID: ${issue.room_id}`);
        
        // Clean up invalid room reference
        await Student.findOneAndUpdate(
          { student_id: issue.student_id },
          { $unset: { room: 1 } }
        );
        console.log(`  ✅ Cleared invalid room reference for ${issue.name}`);
      }
    } else {
      console.log('✅ All student-room references are valid!');
    }
    
    // 5. Display final statistics
    console.log('\n=== FINAL STATISTICS ===');
    
    const updatedRooms = await Room.find({});
    const occupancyStats = {
      available: 0,
      occupied: 0,
      maintenance: 0,
      totalCapacity: 0,
      totalOccupied: 0
    };
    
    for (const room of updatedRooms) {
      occupancyStats.totalCapacity += room.capacity;
      occupancyStats.totalOccupied += room.current_occupancy;
      
      if (room.status === 'available') occupancyStats.available++;
      else if (room.status === 'occupied') occupancyStats.occupied++;
      else if (room.status === 'maintenance') occupancyStats.maintenance++;
    }
    
    console.log('Room Status Summary:');
    console.log(`- Available rooms: ${occupancyStats.available}`);
    console.log(`- Occupied rooms: ${occupancyStats.occupied}`);
    console.log(`- Maintenance rooms: ${occupancyStats.maintenance}`);
    console.log(`- Total capacity: ${occupancyStats.totalCapacity} beds`);
    console.log(`- Currently occupied: ${occupancyStats.totalOccupied} beds`);
    console.log(`- Occupancy rate: ${Math.round((occupancyStats.totalOccupied / occupancyStats.totalCapacity) * 100)}%`);
    
    // 6. Show rooms with students
    const roomsWithStudents = await Room.find({ 
      current_occupancy: { $gt: 0 } 
    }).populate('students', 'name student_id status');
    
    if (roomsWithStudents.length > 0) {
      console.log('\n=== ROOMS WITH OCCUPANTS ===');
      for (const room of roomsWithStudents) {
        console.log(`Room ${room.room_number} (${room.current_occupancy}/${room.capacity}):`);
        const students = await Student.find({ room: room._id }).select('name student_id status');
        for (const student of students) {
          console.log(`  - ${student.name} (${student.student_id}) [${student.status}]`);
        }
      }
    } else {
      console.log('\n❌ NO OCCUPIED ROOMS FOUND - This might be why you can\'t see any occupied rooms!');
      
      // Show available rooms for reference
      const availableRooms = await Room.find({}).limit(5);
      console.log('\nSample rooms in database:');
      for (const room of availableRooms) {
        console.log(`- Room ${room.room_number}: ${room.current_occupancy}/${room.capacity} (${room.status})`);
      }
    }
    
    console.log('\n=== DIAGNOSIS COMPLETE ===');
    process.exit(0);
    
  } catch (error) {
    console.error('Error diagnosing room occupancy:', error);
    process.exit(1);
  }
};

// Run the diagnosis and fix script
fixRoomOccupancy();
