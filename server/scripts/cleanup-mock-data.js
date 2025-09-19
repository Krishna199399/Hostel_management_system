const mongoose = require('mongoose');
const { Student, Room } = require('../models');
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

// Cleanup function
const cleanupMockData = async () => {
  try {
    console.log('Starting cleanup of mock data...');
    
    // Get counts before cleanup
    const studentCountBefore = await Student.countDocuments();
    const roomCountBefore = await Room.countDocuments();
    
    console.log(`\nBefore cleanup:`);
    console.log(`- Students: ${studentCountBefore}`);
    console.log(`- Rooms: ${roomCountBefore}`);
    
    // Remove all students
    const deletedStudents = await Student.deleteMany({});
    console.log(`\n✅ Deleted ${deletedStudents.deletedCount} students`);
    
    // Remove all rooms
    const deletedRooms = await Room.deleteMany({});
    console.log(`✅ Deleted ${deletedRooms.deletedCount} rooms`);
    
    // Verify cleanup
    const studentCountAfter = await Student.countDocuments();
    const roomCountAfter = await Room.countDocuments();
    
    console.log(`\nAfter cleanup:`);
    console.log(`- Students: ${studentCountAfter}`);
    console.log(`- Rooms: ${roomCountAfter}`);
    
    if (studentCountAfter === 0 && roomCountAfter === 0) {
      console.log('\n🎉 Database cleanup completed successfully!');
      console.log('All mock data has been removed.');
    } else {
      console.log('\n⚠️  Some data might still exist. Please check manually.');
    }
    
  } catch (error) {
    console.error('Error during cleanup:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Confirmation prompt
const readline = require('readline');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const askConfirmation = () => {
  return new Promise((resolve) => {
    rl.question('\n🚨 WARNING: This will delete ALL students and rooms from the database!\nAre you sure you want to continue? (yes/no): ', (answer) => {
      rl.close();
      resolve(answer.toLowerCase() === 'yes' || answer.toLowerCase() === 'y');
    });
  });
};

// Run the cleanup function
const main = async () => {
  await connectDB();
  
  const confirmed = await askConfirmation();
  
  if (confirmed) {
    await cleanupMockData();
  } else {
    console.log('Cleanup cancelled.');
    mongoose.connection.close();
  }
};

main().catch(console.error);
