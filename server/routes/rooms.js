const express = require('express');
const { Room, Student } = require('../models');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

// Apply auth middleware to all routes
router.use(auth);

// GET /api/rooms - Get all rooms with filtering, sorting, and pagination
router.get('/', authorize(['rooms.read']), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      status = '',
      room_type = '',
      floor = '',
      availability = '',
      sort_by = 'room_number',
      sort_order = 'asc'
    } = req.query;

    // Build query
    const query = {};

    // Search functionality
    if (search) {
      query.$or = [
        { room_number: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filters
    if (status) query.status = status;
    if (room_type) query.room_type = room_type;
    if (floor) query.floor = parseInt(floor);

    // Availability filter
    if (availability === 'available') {
      query.current_occupancy = { $lt: '$capacity' };
      query.status = { $in: ['available', 'occupied'] };
    } else if (availability === 'full') {
      query.$expr = { $gte: ['$current_occupancy', '$capacity'] };
    }

    // Sort options
    const sortOptions = {};
    sortOptions[sort_by] = sort_order === 'desc' ? -1 : 1;

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute query with population of students
    const rooms = await Room.find(query)
      .populate('students', 'name student_id email status')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    // Get total count for pagination
    const total = await Room.countDocuments(query);

    res.json({
      success: true,
      data: {
        rooms,
        pagination: {
          current_page: pageNum,
          total_pages: Math.ceil(total / limitNum),
          total_rooms: total,
          has_next: pageNum < Math.ceil(total / limitNum),
          has_prev: pageNum > 1
        }
      }
    });
  } catch (error) {
    console.error('Get rooms error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch rooms'
    });
  }
});

// GET /api/rooms/stats - Get room statistics
router.get('/stats', authorize(['rooms.read']), async (req, res) => {
  try {
    const totalRooms = await Room.countDocuments();
    const availableRooms = await Room.countDocuments({ 
      $expr: { $lt: ['$current_occupancy', '$capacity'] },
      status: { $ne: 'maintenance' }
    });
    // Count rooms that have any occupancy > 0 (not just fully occupied rooms)
    const occupiedRooms = await Room.countDocuments({ 
      current_occupancy: { $gt: 0 },
      status: { $ne: 'maintenance' }
    });
    const maintenanceRooms = await Room.countDocuments({ status: 'maintenance' });

    // Room type distribution
    const roomTypeStats = await Room.aggregate([
      { $group: { _id: '$room_type', count: { $sum: 1 } } }
    ]);

    // Floor distribution
    const floorStats = await Room.aggregate([
      { $group: { _id: '$floor', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // Occupancy statistics
    const occupancyStats = await Room.aggregate([
      {
        $group: {
          _id: null,
          total_capacity: { $sum: '$capacity' },
          total_occupied: { $sum: '$current_occupancy' },
          avg_occupancy_rate: { 
            $avg: { 
              $cond: [
                { $gt: ['$capacity', 0] },
                { $divide: ['$current_occupancy', '$capacity'] },
                0
              ]
            }
          }
        }
      }
    ]);

    const occupancyData = occupancyStats[0] || {
      total_capacity: 0,
      total_occupied: 0,
      avg_occupancy_rate: 0
    };

    res.json({
      success: true,
      data: {
        overview: {
          total: totalRooms,
          available: availableRooms,
          occupied: occupiedRooms,
          maintenance: maintenanceRooms,
          occupancy_rate: Math.round(occupancyData.avg_occupancy_rate * 100)
        },
        capacity: {
          total_capacity: occupancyData.total_capacity,
          total_occupied: occupancyData.total_occupied,
          available_spaces: occupancyData.total_capacity - occupancyData.total_occupied
        },
        room_type_distribution: roomTypeStats,
        floor_distribution: floorStats
      }
    });
  } catch (error) {
    console.error('Get room stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch room statistics'
    });
  }
});

// GET /api/rooms/available - Get available rooms
router.get('/available', authorize(['rooms.read']), async (req, res) => {
  try {
    const { room_type = '', floor = '' } = req.query;

    const query = {
      $expr: { $lt: ['$current_occupancy', '$capacity'] },
      status: { $in: ['available', 'occupied'] }
    };

    if (room_type) query.room_type = room_type;
    if (floor) query.floor = parseInt(floor);

    const availableRooms = await Room.find(query)
      .select('room_number floor room_type capacity current_occupancy status')
      .sort({ floor: 1, room_number: 1 });

    res.json({
      success: true,
      data: { rooms: availableRooms }
    });
  } catch (error) {
    console.error('Get available rooms error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch available rooms'
    });
  }
});

// GET /api/rooms/:id - Get single room with students
router.get('/:id', authorize(['rooms.read']), async (req, res) => {
  try {
    const room = await Room.findById(req.params.id)
      .populate('students', 'name student_id email phone status check_in_date');

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    res.json({
      success: true,
      data: { room }
    });
  } catch (error) {
    console.error('Get room error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch room'
    });
  }
});

// POST /api/rooms - Create new room
router.post('/', authorize(['rooms.write']), async (req, res) => {
  try {
    const {
      room_number,
      floor,
      room_type,
      capacity,
      amenities,
      description,
      images
    } = req.body;

    // Validation
    if (!room_number || !floor || !room_type || !capacity) {
      return res.status(400).json({
        success: false,
        message: 'Required fields: room_number, floor, room_type, capacity'
      });
    }

    // Check if room number already exists
    const existingRoom = await Room.findOne({ room_number });
    if (existingRoom) {
      return res.status(400).json({
        success: false,
        message: 'Room number already exists'
      });
    }

    // Create room
    const room = new Room({
      room_number,
      floor: parseInt(floor),
      room_type,
      capacity: parseInt(capacity),
      current_occupancy: 0,
      amenities: amenities || [],
      description,
      images: images || [],
      status: 'available'
    });

    await room.save();

    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      data: { room }
    });
  } catch (error) {
    console.error('Create room error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Room number already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to create room'
    });
  }
});

// PUT /api/rooms/:id - Update room
router.put('/:id', authorize(['rooms.write']), async (req, res) => {
  try {
    const roomId = req.params.id;
    const updates = req.body;

    const currentRoom = await Room.findById(roomId);
    if (!currentRoom) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // If capacity is being reduced, check if current occupancy allows it
    if (updates.capacity && updates.capacity < currentRoom.current_occupancy) {
      return res.status(400).json({
        success: false,
        message: `Cannot reduce capacity below current occupancy (${currentRoom.current_occupancy})`
      });
    }

    // If room number is being changed, check for duplicates
    if (updates.room_number && updates.room_number !== currentRoom.room_number) {
      const existingRoom = await Room.findOne({ 
        room_number: updates.room_number,
        _id: { $ne: roomId }
      });
      if (existingRoom) {
        return res.status(400).json({
          success: false,
          message: 'Room number already exists'
        });
      }
    }

    const updatedRoom = await Room.findByIdAndUpdate(
      roomId,
      updates,
      { new: true, runValidators: true }
    ).populate('students', 'name student_id email status');

    res.json({
      success: true,
      message: 'Room updated successfully',
      data: { room: updatedRoom }
    });
  } catch (error) {
    console.error('Update room error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Room number already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to update room'
    });
  }
});

// DELETE /api/rooms/:id - Delete room
router.delete('/:id', authorize(['rooms.delete']), async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Check if room has students
    if (room.current_occupancy > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete room with current occupants. Please reassign students first.'
      });
    }

    // Remove room reference from any students (safety check)
    await Student.updateMany(
      { room: req.params.id },
      { $unset: { room: 1 }, check_out_date: new Date() }
    );

    await Room.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Room deleted successfully'
    });
  } catch (error) {
    console.error('Delete room error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete room'
    });
  }
});

module.exports = router;
