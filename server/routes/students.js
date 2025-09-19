const express = require('express');
const { Student, Room } = require('../models');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

// Apply auth middleware to all routes
router.use(auth);

// GET /api/students - Get all students with filtering, sorting, and pagination
router.get('/', authorize(['students.read']), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      status = '',
      room = '',
      gender = '',
      course = '',
      year_of_study = '',
      sort_by = 'name',
      sort_order = 'asc'
    } = req.query;

    // Build query
    const query = {};

    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { student_id: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    // Filters
    if (status) query.status = status;
    if (room) query.room = room;
    if (gender) query.gender = gender;
    if (course) query.course = { $regex: course, $options: 'i' };
    if (year_of_study) query.year_of_study = parseInt(year_of_study);

    // Sort options
    const sortOptions = {};
    sortOptions[sort_by] = sort_order === 'desc' ? -1 : 1;

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const students = await Student.find(query)
      .populate('room', 'room_number floor room_type')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    // Get total count for pagination
    const total = await Student.countDocuments(query);

    res.json({
      success: true,
      data: {
        students,
        pagination: {
          current_page: pageNum,
          total_pages: Math.ceil(total / limitNum),
          total_students: total,
          has_next: pageNum < Math.ceil(total / limitNum),
          has_prev: pageNum > 1
        }
      }
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch students'
    });
  }
});


// POST /api/students - Create a new student
router.post('/', auth, async (req, res) => {
  try {
    console.log('Creating student with data:', {
      student_id: req.body.student_id,
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      gender: req.body.gender,
      profile_image: req.body.profile_image ? 'Image data received (length: ' + req.body.profile_image.length + ')' : 'No image data',
      room: req.body.room || 'No room ID provided'
    });
    
    // Log the request body keys to check what's being sent
    console.log('Request body keys:', Object.keys(req.body));
    
    // Validate required fields
    const requiredFields = ['student_id', 'name', 'email', 'phone', 'gender'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    
    if (missingFields.length > 0) {
      console.error('Missing required fields:', missingFields);
      return res.status(400).json({ 
        message: `Missing required fields: ${missingFields.join(', ')}`,
        error: 'Validation failed',
        missingFields
      });
    }
    
    // Check if student ID already exists (excluding draft students)
    if (req.body.student_id) {
      const existingStudent = await Student.findOne({ 
        student_id: req.body.student_id,
        status: { $ne: 'draft' } // Exclude draft students from the check
      });
      if (existingStudent) {
        console.log('Student ID conflict:', req.body.student_id, 'exists for student:', existingStudent.name);
        return res.status(400).json({ 
          message: `Student ID '${req.body.student_id}' already exists for student: ${existingStudent.name}. Please use a different Student ID.`,
          conflict_type: 'student_id',
          existing_student: {
            id: existingStudent._id,
            name: existingStudent.name,
            student_id: existingStudent.student_id
          }
        });
      }
    }
    
    // Check if email already exists
    if (req.body.email) {
      const existingEmail = await Student.findOne({ email: req.body.email });
      if (existingEmail) {
        return res.status(400).json({ message: 'Email already exists' });
      }
    }
    
    // If room is specified, check if it exists and has space
    // Support both room, room_id, and room_number for backward compatibility
    const roomIdentifier = req.body.room || req.body.room_id || req.body.room_number;
    if (roomIdentifier) {
      let room = null;
      
      // Check if roomIdentifier looks like a valid ObjectId (24 hex characters)
      const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(roomIdentifier);
      
      if (isValidObjectId) {
        try {
          room = await Room.findById(roomIdentifier);
        } catch (error) {
          console.log('Room lookup by ID failed:', error.message);
        }
      }
      
      // If not found by ID or not a valid ObjectId, try to find by room_number or room_name
      if (!room) {
        console.log('Looking up room by room_number:', roomIdentifier);
        room = await Room.findOne({
          $or: [
            { room_number: roomIdentifier },
            { room_name: roomIdentifier }
          ]
        });
      }
      
      if (!room) {
        console.log('Room not found with identifier:', roomIdentifier);
        // Don't fail if room is not found - just skip room assignment
        console.log('Skipping room assignment - room not found');
      } else {
        if (room.current_occupancy >= room.capacity) {
          return res.status(400).json({ message: `Room ${room.room_number} is at full capacity` });
        }
        
        // Update room occupancy
        await Room.findByIdAndUpdate(room._id, {
          $inc: { current_occupancy: 1 },
          $set: { 
            status: room.current_occupancy + 1 >= room.capacity ? 'occupied' : 'available'
          }
        });
        
        // Set room reference and number in student record
        req.body.room = room._id; // Store the ObjectId reference
        req.body.room_number = room.room_number;
        console.log('Assigned student to room:', room.room_number);
        
        // Also store bed_number and block if provided in the request
        if (req.body.bed_number) {
          console.log('Setting bed number:', req.body.bed_number);
        }
        if (req.body.block) {
          console.log('Setting block:', req.body.block);
        }
      }
    }
    
    // Create and save the student
    try {
      // Log the full request body for debugging
      console.log('Full request body:', JSON.stringify(req.body, null, 2));
      
      // Create a new student instance
      const student = new Student(req.body);
      
      // Log the student instance before saving
      console.log('Student instance before save:', JSON.stringify(student, null, 2));
      console.log('Attempting to save student with ID:', student.student_id);
      
      // Save the student
      const savedStudent = await student.save();
      console.log('Student saved successfully:', savedStudent._id);
      res.status(201).json(savedStudent);
    } catch (saveError) {
      console.error('Error saving student:', saveError);
      console.error('Error name:', saveError.name);
      console.error('Error message:', saveError.message);
      console.error('Error code:', saveError.code);
      
      // Handle mongoose validation errors
      if (saveError.name === 'ValidationError') {
        const validationErrors = Object.values(saveError.errors).map(err => err.message);
        console.error('Validation errors:', validationErrors);
        return res.status(400).json({ 
          message: `Validation failed: ${validationErrors.join(', ')}`,
          error: 'ValidationError',
          details: validationErrors
        });
      }
      
      // Handle mongoose duplicate key errors
      if (saveError.code === 11000) {
        const field = Object.keys(saveError.keyPattern || {})[0];
        console.error('Duplicate key error on field:', field);
        return res.status(400).json({ 
          message: `${field || 'Field'} already exists`,
          error: 'DuplicateError',
          field: field
        });
      }
      
      // Handle cast errors (invalid data types)
      if (saveError.name === 'CastError') {
        console.error('Cast error on field:', saveError.path, 'with value:', saveError.value);
        return res.status(400).json({ 
          message: `Invalid value for field '${saveError.path}': ${saveError.value}`,
          error: 'CastError',
          field: saveError.path,
          value: saveError.value
        });
      }
      
      // Generic error fallback
      res.status(400).json({ 
        message: 'Error saving student', 
        error: saveError.message || 'Unknown error',
        errorType: saveError.name || 'UnknownError'
      });
    }
  } catch (error) {
    console.error('Error in student creation route:', error);
    res.status(400).json({ message: 'Error creating student', error: error.message });
  }
});

// PUT /api/students/:id - Update a student
router.put('/:id', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Handle room changes
    if (req.body.room_id && req.body.room_id !== student.room_id?.toString()) {
      // Decrease occupancy in old room if exists
      if (student.room_id) {
        const oldRoom = await Room.findById(student.room_id);
        if (oldRoom) {
          await Room.findByIdAndUpdate(student.room_id, {
            $inc: { current_occupancy: -1 },
            $set: { status: 'available' }
          });
        }
      }
      
      // Increase occupancy in new room
      const newRoom = await Room.findById(req.body.room_id);
      if (!newRoom) {
        return res.status(400).json({ message: 'New room not found' });
      }
      
      if (newRoom.current_occupancy >= newRoom.capacity) {
        return res.status(400).json({ message: 'New room is at full capacity' });
      }
      
      await Room.findByIdAndUpdate(req.body.room_id, {
        $inc: { current_occupancy: 1 },
        $set: { 
          status: newRoom.current_occupancy + 1 >= newRoom.capacity ? 'occupied' : 'available'
        }
      });
      
      // Set room number in student record
      req.body.room_number = newRoom.room_number;
    }
    
    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    
    res.json(updatedStudent);
  } catch (error) {
    res.status(400).json({ message: 'Error updating student', error: error.message });
  }
});

// GET /api/students/stats - Get student statistics
router.get('/stats', authorize(['students.read']), async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const activeStudents = await Student.countDocuments({ status: 'active' });
    const inactiveStudents = await Student.countDocuments({ status: 'inactive' });
    const graduatedStudents = await Student.countDocuments({ status: 'graduated' });
    const suspendedStudents = await Student.countDocuments({ status: 'suspended' });

    // Gender distribution
    const genderStats = await Student.aggregate([
      { $group: { _id: '$gender', count: { $sum: 1 } } }
    ]);

    // Course distribution
    const courseStats = await Student.aggregate([
      { $group: { _id: '$course', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Transform course stats to departments format for frontend compatibility
    const departments = courseStats.map(stat => ({
      course: stat._id,
      count: stat.count
    }));

    // Year of study distribution
    const yearStats = await Student.aggregate([
      { $group: { _id: '$year_of_study', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // Students with rooms vs without rooms
    const withRooms = await Student.countDocuments({ room: { $ne: null } });
    const withoutRooms = totalStudents - withRooms;

    res.json({
      success: true,
      data: {
        total: totalStudents,
        active: activeStudents,
        departments: departments,
        overview: {
          total: totalStudents,
          active: activeStudents,
          inactive: inactiveStudents,
          graduated: graduatedStudents,
          suspended: suspendedStudents,
          with_rooms: withRooms,
          without_rooms: withoutRooms
        },
        gender_distribution: genderStats,
        course_distribution: courseStats,
        year_distribution: yearStats
      }
    });
  } catch (error) {
    console.error('Get student stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch student statistics'
    });
  }
});


// GET /api/students/:id - Get a specific student
router.get('/:id', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('room', 'room_number block floor room_type capacity current_occupancy');
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching student', error: error.message });
  }
});

// DELETE /api/students/:id - Delete student
router.delete('/:id', authorize(['students.delete']), async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // If student has a room, update room occupancy
    if (student.room) {
      const room = await Room.findById(student.room);
      if (room) {
        await Room.findByIdAndUpdate(student.room, {
          $inc: { current_occupancy: -1 }
        });
        
        // Update room status if no occupants left
        if (room.current_occupancy <= 1) {
          await Room.findByIdAndUpdate(student.room, {
            status: 'available'
          });
        }
      }
    }

    await Student.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Student deleted successfully'
    });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete student'
    });
  }
});

// POST /api/students/:id/assign-room - Assign room to student
router.post('/:id/assign-room', authorize(['students.write']), async (req, res) => {
  try {
    const { room_id } = req.body;
    const student_id = req.params.id;

    if (!room_id) {
      return res.status(400).json({
        success: false,
        message: 'Room ID is required'
      });
    }

    const student = await Student.findById(student_id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const room = await Room.findById(room_id);
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Check room capacity
    if (room.current_occupancy >= room.capacity) {
      return res.status(400).json({
        success: false,
        message: 'Room is at full capacity'
      });
    }

    // Check if student already has a room
    if (student.room) {
      return res.status(400).json({
        success: false,
        message: 'Student already has a room assigned. Please unassign first.'
      });
    }

    // Assign room
    student.room = room_id;
    student.check_in_date = new Date();
    student.check_out_date = null;
    await student.save();

    // Update room occupancy
    await Room.findByIdAndUpdate(room_id, {
      $inc: { current_occupancy: 1 },
      status: 'occupied'
    });

    const updatedStudent = await Student.findById(student_id)
      .populate('room', 'room_number floor room_type');

    res.json({
      success: true,
      message: 'Room assigned successfully',
      data: { student: updatedStudent }
    });
  } catch (error) {
    console.error('Assign room error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to assign room'
    });
  }
});


router.post('/:id/unassign-room', authorize(['students.write']), async (req, res) => {
  try {
    const student_id = req.params.id;

    const student = await Student.findById(student_id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    if (!student.room) {
      return res.status(400).json({
        success: false,
        message: 'Student does not have a room assigned'
      });
    }

    const room_id = student.room;

    // Unassign room
    student.room = null;
    student.check_out_date = new Date();
    await student.save();

    // Update room occupancy
    const room = await Room.findById(room_id);
    if (room) {
      await Room.findByIdAndUpdate(room_id, {
        $inc: { current_occupancy: -1 }
      });
      
      // Update room status if no occupants left
      if (room.current_occupancy <= 1) {
        await Room.findByIdAndUpdate(room_id, {
          status: 'available'
        });
      }
    }

    const updatedStudent = await Student.findById(student_id);

    res.json({
      success: true,
      message: 'Room unassigned successfully',
      data: { student: updatedStudent }
    });
  } catch (error) {
    console.error('Unassign room error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to unassign room'
    });
  }
});

// GET /api/students/check-availability/:student_id - Check if student ID is available
router.get('/check-availability/:student_id', auth, async (req, res) => {
  try {
    const { student_id } = req.params;
    
    if (!student_id) {
      return res.status(400).json({
        success: false,
        message: 'Student ID is required'
      });
    }
    
    // Check if student ID exists (excluding draft students)
    const existingStudent = await Student.findOne({ 
      student_id,
      status: { $ne: 'draft' }
    }).select('name student_id status');
    
    const isAvailable = !existingStudent;
    
    res.json({
      success: true,
      data: {
        student_id,
        available: isAvailable,
        existing_student: existingStudent || null
      }
    });
  } catch (error) {
    console.error('Check availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check student ID availability'
    });
  }
});

// GET /api/students/search/suggestions - Get search suggestions
router.get('/search/suggestions', authorize(['students.read']), async (req, res) => {
  try {
    const { q = '', limit = 10 } = req.query;
    
    if (!q || q.length < 2) {
      return res.json({
        success: true,
        data: { suggestions: [] }
      });
    }

    const suggestions = await Student.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { student_id: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } }
      ]
    })
    .select('name student_id email')
    .limit(parseInt(limit));

    res.json({
      success: true,
      data: { suggestions }
    });
  } catch (error) {
    console.error('Get suggestions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get suggestions'
    });
  }
});

module.exports = router;
