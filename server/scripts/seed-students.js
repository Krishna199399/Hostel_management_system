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

// Sample student data
const sampleStudents = [
  {
    student_id: 'ST001',
    name: 'Arjun Sharma',
    email: 'arjun.sharma@student.edu',
    phone: '+91-9876543210',
    date_of_birth: new Date('2000-05-15'),
    gender: 'male',
    address: '123 Main Street, Delhi, 110001',
    emergency_contact_name: 'Raj Sharma',
    emergency_contact_phone: '+91-9876543211',
    course: 'Computer Science Engineering',
    year_of_study: 2,
    check_in_date: new Date('2024-08-01'),
    status: 'active'
  },
  {
    student_id: 'ST002',
    name: 'Priya Patel',
    email: 'priya.patel@student.edu',
    phone: '+91-9876543212',
    date_of_birth: new Date('2001-03-22'),
    gender: 'female',
    address: '456 Park Avenue, Mumbai, 400001',
    emergency_contact_name: 'Amit Patel',
    emergency_contact_phone: '+91-9876543213',
    course: 'Electrical Engineering',
    year_of_study: 2,
    check_in_date: new Date('2024-08-02'),
    status: 'active'
  },
  {
    student_id: 'ST003',
    name: 'Rahul Kumar',
    email: 'rahul.kumar@student.edu',
    phone: '+91-9876543214',
    date_of_birth: new Date('1999-12-10'),
    gender: 'male',
    address: '789 Garden Road, Bangalore, 560001',
    emergency_contact_name: 'Sunita Kumar',
    emergency_contact_phone: '+91-9876543215',
    course: 'Mechanical Engineering',
    year_of_study: 3,
    check_in_date: new Date('2024-08-03'),
    status: 'active'
  },
  {
    student_id: 'ST004',
    name: 'Sneha Reddy',
    email: 'sneha.reddy@student.edu',
    phone: '+91-9876543216',
    date_of_birth: new Date('2002-01-18'),
    gender: 'female',
    address: '321 Lake View, Hyderabad, 500001',
    emergency_contact_name: 'Venkat Reddy',
    emergency_contact_phone: '+91-9876543217',
    course: 'Information Technology',
    year_of_study: 1,
    check_in_date: new Date('2024-08-04'),
    status: 'active'
  },
  {
    student_id: 'ST005',
    name: 'Vikram Singh',
    email: 'vikram.singh@student.edu',
    phone: '+91-9876543218',
    date_of_birth: new Date('2000-09-25'),
    gender: 'male',
    address: '654 Hill Station, Pune, 411001',
    emergency_contact_name: 'Rajesh Singh',
    emergency_contact_phone: '+91-9876543219',
    course: 'Civil Engineering',
    year_of_study: 2,
    check_in_date: new Date('2024-08-05'),
    status: 'active'
  },
  {
    student_id: 'ST006',
    name: 'Karna Arjun',
    email: 'karna.arjun@student.edu',
    phone: '+91-9876543220',
    date_of_birth: new Date('2001-07-12'),
    gender: 'male',
    address: '987 Temple Street, Chennai, 600001',
    emergency_contact_name: 'Lakshmi Arjun',
    emergency_contact_phone: '+91-9876543221',
    course: 'Electronics Engineering',
    year_of_study: 2,
    check_in_date: new Date('2024-08-06'),
    status: 'active'
  }
];

// Seed function
const seedStudents = async () => {
  try {
    console.log('Starting student seeding...');
    
    // Check for existing students
    const existingCount = await Student.countDocuments();
    if (existingCount > 0) {
      console.log(`Found ${existingCount} existing students. Skipping seed to avoid duplicates.`);
      console.log('If you want to reseed, please clear the students collection first.');
      return;
    }
    
    // Get available rooms to assign some students
    const availableRooms = await Room.find({ 
      $expr: { $lt: ['$current_occupancy', '$capacity'] },
      status: { $ne: 'maintenance' }
    }).limit(6);
    
    console.log(`Found ${availableRooms.length} available rooms for assignment`);
    
    // Assign rooms to some students and update room occupancy
    for (let i = 0; i < Math.min(sampleStudents.length, availableRooms.length); i++) {
      const student = sampleStudents[i];
      const room = availableRooms[i];
      
      // Assign room to student
      student.room = room._id;
      
      // Update room occupancy
      await Room.findByIdAndUpdate(room._id, {
        $inc: { current_occupancy: 1 },
        $push: { students: student._id }
      });
      
      console.log(`Assigned room ${room.room_number} to student ${student.name}`);
    }
    
    // Insert sample students
    const insertedStudents = await Student.insertMany(sampleStudents);
    console.log(`Successfully seeded ${insertedStudents.length} students`);
    
    // Update room student references
    for (let i = 0; i < Math.min(insertedStudents.length, availableRooms.length); i++) {
      const student = insertedStudents[i];
      const room = availableRooms[i];
      
      await Room.findByIdAndUpdate(room._id, {
        $push: { students: student._id }
      });
    }
    
    // Show summary
    const statusSummary = await Student.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    
    console.log('\nStudent summary by status:');
    statusSummary.forEach(item => {
      console.log(`- ${item._id}: ${item.count} students`);
    });
    
    const courseSummary = await Student.aggregate([
      { $group: { _id: '$course', count: { $sum: 1 } } }
    ]);
    
    console.log('\nStudent summary by course:');
    courseSummary.forEach(item => {
      console.log(`- ${item._id}: ${item.count} students`);
    });
    
    console.log('\nStudent seeding completed successfully!');
    
  } catch (error) {
    console.error('Error seeding students:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Run the seed function
const main = async () => {
  await connectDB();
  await seedStudents();
};

main().catch(console.error);
