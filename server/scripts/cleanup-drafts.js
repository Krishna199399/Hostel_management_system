#!/usr/bin/env node

/**
 * Cleanup script to remove draft students and fix any duplicate student ID issues
 * Usage: node server/scripts/cleanup-drafts.js
 */

const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const Student = require('../models/Student');
const { connectDB } = require('../config/database');

async function cleanupDraftStudents() {
  try {
    console.log('🧹 Starting cleanup of draft students...');
    
    // Connect to database
    await connectDB();
    
    // Find all draft students
    const draftStudents = await Student.find({ status: 'draft' });
    console.log(`📋 Found ${draftStudents.length} draft students`);
    
    if (draftStudents.length > 0) {
      // List draft students before deletion
      console.log('Draft students to be removed:');
      draftStudents.forEach(student => {
        console.log(`- ${student.student_id}: ${student.name} (${student.email})`);
      });
      
      // Delete all draft students
      const result = await Student.deleteMany({ status: 'draft' });
      console.log(`✅ Removed ${result.deletedCount} draft students`);
    }
    
    // Check for any students with duplicate student_id
    console.log('\n🔍 Checking for duplicate student IDs...');
    const duplicates = await Student.aggregate([
      {
        $group: {
          _id: '$student_id',
          count: { $sum: 1 },
          students: { $push: { id: '$_id', name: '$name', status: '$status' } }
        }
      },
      {
        $match: { count: { $gt: 1 } }
      }
    ]);
    
    if (duplicates.length > 0) {
      console.log(`⚠️  Found ${duplicates.length} duplicate student ID groups:`);
      duplicates.forEach(group => {
        console.log(`Student ID "${group._id}" has ${group.count} entries:`);
        group.students.forEach(student => {
          console.log(`  - ${student.name} (${student.status}) [${student.id}]`);
        });
      });
      
      // Optionally remove duplicates (keeping the first active one)
      console.log('\n🔧 Cleaning up duplicates (keeping first active student for each ID)...');
      let cleanedCount = 0;
      
      for (const group of duplicates) {
        const students = group.students;
        
        // Find the first active student, or just the first one if no active
        const activeStudent = students.find(s => s.status === 'active') || students[0];
        
        // Remove all others
        const toRemove = students.filter(s => s.id.toString() !== activeStudent.id.toString());
        
        for (const student of toRemove) {
          await Student.findByIdAndDelete(student.id);
          console.log(`  ❌ Removed duplicate: ${student.name} [${student.id}]`);
          cleanedCount++;
        }
        
        console.log(`  ✅ Kept: ${activeStudent.name} [${activeStudent.id}]`);
      }
      
      console.log(`\n✅ Cleaned up ${cleanedCount} duplicate entries`);
    } else {
      console.log('✅ No duplicate student IDs found');
    }
    
    // Show final statistics
    console.log('\n📊 Final Statistics:');
    const totalStudents = await Student.countDocuments();
    const activeStudents = await Student.countDocuments({ status: 'active' });
    const draftStudentsRemaining = await Student.countDocuments({ status: 'draft' });
    
    console.log(`- Total Students: ${totalStudents}`);
    console.log(`- Active Students: ${activeStudents}`);
    console.log(`- Draft Students: ${draftStudentsRemaining}`);
    
    console.log('\n🎉 Cleanup completed successfully!');
    
  } catch (error) {
    console.error('❌ Error during cleanup:', error);
  } finally {
    // Close database connection
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      console.log('📤 Database connection closed');
    }
    process.exit(0);
  }
}

// Run the cleanup
cleanupDraftStudents();
