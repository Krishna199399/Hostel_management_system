#!/usr/bin/env node

/**
 * Test script to validate student creation and identify validation issues
 * Usage: node server/scripts/test-student-creation.js
 */

const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const Student = require('../models/Student');
const { connectDB } = require('../config/database');

async function testStudentCreation() {
  try {
    console.log('🧪 Testing student creation...');
    
    // Connect to database
    await connectDB();
    console.log('✅ Database connected successfully');
    
    // Test student data (similar to what the frontend would send)
    const testStudentData = {
      student_id: 'TEST2025001',
      name: 'Test Student',
      email: 'test.student@example.com',
      phone: '1234567890',
      date_of_birth: new Date('2000-01-01'),
      gender: 'male',
      address: 'Test Address, Test City',
      emergency_contact_name: 'Test Contact',
      emergency_contact_phone: '9876543210',
      course: 'Computer Science',
      year_of_study: 2,
      check_in_date: new Date(),
      status: 'active',
      profile_image: '',
      notes: 'Test student for validation'
    };
    
    console.log('📝 Test student data:', {
      ...testStudentData,
      profile_image: 'omitted',
      date_of_birth: testStudentData.date_of_birth.toISOString().split('T')[0],
      check_in_date: testStudentData.check_in_date.toISOString().split('T')[0]
    });
    
    // Check if test student already exists
    const existingStudent = await Student.findOne({ student_id: testStudentData.student_id });
    if (existingStudent) {
      console.log('🧹 Removing existing test student...');
      await Student.findByIdAndDelete(existingStudent._id);
    }
    
    // Create a new student instance
    const student = new Student(testStudentData);
    
    console.log('🔍 Validating student data...');
    
    // Validate the student (this will catch validation errors before save)
    try {
      await student.validate();
      console.log('✅ Student data validation passed');
    } catch (validationError) {
      console.error('❌ Validation errors:', validationError.errors);
      throw validationError;
    }
    
    // Save the student
    console.log('💾 Saving student to database...');
    const savedStudent = await student.save();
    
    console.log('✅ Test student saved successfully!');
    console.log('📋 Saved student details:', {
      id: savedStudent._id,
      student_id: savedStudent.student_id,
      name: savedStudent.name,
      status: savedStudent.status,
      createdAt: savedStudent.createdAt
    });
    
    // Clean up - remove test student
    console.log('🧹 Cleaning up test student...');
    await Student.findByIdAndDelete(savedStudent._id);
    console.log('✅ Test student removed');
    
    console.log('\n🎉 Student creation test completed successfully!');
    console.log('✅ The student creation system is working correctly');
    
  } catch (error) {
    console.error('❌ Test failed with error:', error.name);
    console.error('📄 Error message:', error.message);
    
    if (error.name === 'ValidationError') {
      console.error('📋 Validation errors:');
      Object.keys(error.errors).forEach(field => {
        console.error(`  - ${field}: ${error.errors[field].message}`);
      });
    }
    
    if (error.code === 11000) {
      console.error('🔄 Duplicate key error:', error.keyPattern);
    }
    
    console.error('📊 Full error object:', error);
    
  } finally {
    // Close database connection
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      console.log('📤 Database connection closed');
    }
    process.exit(0);
  }
}

// Run the test
testStudentCreation();
