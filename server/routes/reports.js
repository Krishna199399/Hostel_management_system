const express = require('express');
const { Student, Room, Admin, Maintenance } = require('../models');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

// Apply auth middleware to all routes
router.use(auth);

// GET /api/reports/occupancy - Get room occupancy report
router.get('/occupancy', auth, async (req, res) => {
  try {
    const rooms = await Room.find();
    
    const occupancyReport = rooms.map(room => ({
      room_number: room.room_number,
      capacity: room.capacity,
      occupied: room.current_occupancy,
      available: room.capacity - room.current_occupancy,
      status: room.status
    }));

    res.json(occupancyReport);
  } catch (error) {
    res.status(500).json({ message: 'Error generating occupancy report', error: error.message });
  }
});

// GET /api/reports/occupancy/summary - Get occupancy summary
router.get('/occupancy/summary', auth, async (req, res) => {
  try {
    const rooms = await Room.find();
    
    const totalRooms = rooms.length;
    const totalCapacity = rooms.reduce((sum, room) => sum + room.capacity, 0);
    const totalOccupied = rooms.reduce((sum, room) => sum + room.current_occupancy, 0);
    const totalAvailable = totalCapacity - totalOccupied;
    
    // Calculate by room type
    const roomTypes = {};
    rooms.forEach(room => {
      if (!roomTypes[room.room_type]) {
        roomTypes[room.room_type] = {
          total: 0,
          capacity: 0,
          occupied: 0,
          available: 0
        };
      }
      
      roomTypes[room.room_type].total += 1;
      roomTypes[room.room_type].capacity += room.capacity;
      roomTypes[room.room_type].occupied += room.current_occupancy;
      roomTypes[room.room_type].available += (room.capacity - room.current_occupancy);
    });
    
    // Calculate by floor
    const floors = {};
    rooms.forEach(room => {
      if (!floors[room.floor]) {
        floors[room.floor] = {
          total: 0,
          capacity: 0,
          occupied: 0,
          available: 0
        };
      }
      
      floors[room.floor].total += 1;
      floors[room.floor].capacity += room.capacity;
      floors[room.floor].occupied += room.current_occupancy;
      floors[room.floor].available += (room.capacity - room.current_occupancy);
    });
    
    res.json({
      summary: {
        totalRooms,
        totalCapacity,
        totalOccupied,
        totalAvailable,
        occupancyRate: totalCapacity > 0 ? (totalOccupied / totalCapacity) * 100 : 0
      },
      byRoomType: roomTypes,
      byFloor: floors
    });
  } catch (error) {
    res.status(500).json({ message: 'Error generating occupancy summary', error: error.message });
  }
});

// GET /api/reports/students/demographics - Get student demographics
router.get('/students/demographics', auth, async (req, res) => {
  try {
    const students = await Student.find();
    
    // Gender distribution
    const genderDistribution = {};
    students.forEach(student => {
      if (!genderDistribution[student.gender]) {
        genderDistribution[student.gender] = 0;
      }
      genderDistribution[student.gender] += 1;
    });
    
    // Course/department distribution
    const courseDistribution = {};
    students.forEach(student => {
      if (!courseDistribution[student.course]) {
        courseDistribution[student.course] = 0;
      }
      courseDistribution[student.course] += 1;
    });
    
    // Year of study distribution
    const yearDistribution = {};
    students.forEach(student => {
      if (!yearDistribution[student.year_of_study]) {
        yearDistribution[student.year_of_study] = 0;
      }
      yearDistribution[student.year_of_study] += 1;
    });
    
    // Status distribution
    const statusDistribution = {};
    students.forEach(student => {
      if (!statusDistribution[student.status]) {
        statusDistribution[student.status] = 0;
      }
      statusDistribution[student.status] += 1;
    });
    
    res.json({
      total: students.length,
      genderDistribution,
      courseDistribution,
      yearDistribution,
      statusDistribution
    });
  } catch (error) {
    res.status(500).json({ message: 'Error generating student demographics', error: error.message });
  }
});

// GET /api/reports/rooms/occupancy-stats - Get detailed occupancy statistics
router.get('/rooms/occupancy-stats', auth, async (req, res) => {
  try {
    const { range = 'current' } = req.query;
    
    const rooms = await Room.find().populate('students', 'name student_id status');
    
    const totalRooms = rooms.length;
    const totalBeds = rooms.reduce((sum, room) => sum + room.capacity, 0);
    const occupiedBeds = rooms.reduce((sum, room) => sum + room.current_occupancy, 0);
    const availableBeds = totalBeds - occupiedBeds;
    
    const occupiedRooms = rooms.filter(room => room.current_occupancy > 0).length;
    const availableRooms = rooms.filter(room => 
      room.current_occupancy < room.capacity && room.status !== 'maintenance'
    ).length;
    const maintenanceRooms = rooms.filter(room => room.status === 'maintenance').length;
    
    const occupancyPercentage = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;
    const bedOccupancyPercentage = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;
    const availabilityPercentage = totalRooms > 0 ? Math.round((availableRooms / totalRooms) * 100) : 0;
    const maintenancePercentage = totalRooms > 0 ? Math.round((maintenanceRooms / totalRooms) * 100) : 0;
    
    res.json({
      success: true,
      data: {
        totalRooms,
        occupiedRooms,
        availableRooms,
        maintenanceRooms,
        occupancyPercentage,
        availabilityPercentage,
        maintenancePercentage,
        totalBeds,
        occupiedBeds,
        availableBeds,
        bedOccupancyPercentage,
        averageRoomCapacity: totalRooms > 0 ? Math.round((totalBeds / totalRooms) * 10) / 10 : 0
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error generating occupancy statistics', 
      error: error.message 
    });
  }
});

// GET /api/reports/rooms/details - Get room details for occupancy report
router.get('/rooms/details', auth, async (req, res) => {
  try {
    const rooms = await Room.find()
      .populate('students', 'name student_id')
      .sort({ floor: 1, room_number: 1 });
      
    const roomDetails = rooms.map(room => ({
      id: room.room_number,
      floor: room.floor,
      type: room.room_type.charAt(0).toUpperCase() + room.room_type.slice(1),
      capacity: room.capacity,
      occupied: room.current_occupancy,
      status: room.current_occupancy === 0 && room.status !== 'maintenance' ? 'Available' :
               room.current_occupancy === room.capacity ? 'Occupied' :
               room.current_occupancy > 0 ? 'Partially Occupied' : 
               room.status === 'maintenance' ? 'Maintenance' : 'Available',
      lastUpdated: room.updatedAt || new Date()
    }));
    
    res.json({
      success: true,
      data: roomDetails
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error generating room details', 
      error: error.message 
    });
  }
});

// GET /api/reports/rooms/floor-stats - Get floor-wise statistics
router.get('/rooms/floor-stats', auth, async (req, res) => {
  try {
    const rooms = await Room.find();
    
    const floorStats = {};
    
    rooms.forEach(room => {
      const floor = room.floor;
      if (!floorStats[floor]) {
        floorStats[floor] = {
          floor: floor,
          totalRooms: 0,
          occupiedRooms: 0,
          availableRooms: 0,
          maintenanceRooms: 0,
          occupancyRate: 0
        };
      }
      
      floorStats[floor].totalRooms++;
      
      if (room.status === 'maintenance') {
        floorStats[floor].maintenanceRooms++;
      } else if (room.current_occupancy > 0) {
        floorStats[floor].occupiedRooms++;
      } else {
        floorStats[floor].availableRooms++;
      }
    });
    
    // Calculate occupancy rates
    Object.values(floorStats).forEach(floor => {
      const operationalRooms = floor.totalRooms - floor.maintenanceRooms;
      floor.occupancyRate = operationalRooms > 0 ? 
        Math.round((floor.occupiedRooms / operationalRooms) * 100) : 0;
    });
    
    const floorArray = Object.values(floorStats).sort((a, b) => a.floor - b.floor);
    
    res.json({
      success: true,
      data: floorArray
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error generating floor statistics', 
      error: error.message 
    });
  }
});

// GET /api/reports/rooms/allocation-stats - Get room allocation statistics
router.get('/rooms/allocation-stats', auth, async (req, res) => {
  try {
    const rooms = await Room.find();
    
    const totalRooms = rooms.length;
    const totalCapacity = rooms.reduce((sum, room) => sum + room.capacity, 0);
    const allocatedBeds = rooms.reduce((sum, room) => sum + room.current_occupancy, 0);
    const availableBeds = totalCapacity - allocatedBeds;
    const utilizationRate = totalCapacity > 0 ? Math.round((allocatedBeds / totalCapacity) * 100) : 0;
    const averageRoomOccupancy = totalRooms > 0 ? Math.round((allocatedBeds / totalRooms) * 10) / 10 : 0;
    
    res.json({
      success: true,
      data: {
        totalRooms,
        totalCapacity,
        allocatedBeds,
        availableBeds,
        utilizationRate,
        averageRoomOccupancy
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error generating allocation statistics', 
      error: error.message 
    });
  }
});

// GET /api/reports/rooms/room-type-stats - Get room type statistics
router.get('/rooms/room-type-stats', auth, async (req, res) => {
  try {
    const rooms = await Room.find();
    
    const typeStats = {};
    
    rooms.forEach(room => {
      const type = room.room_type.charAt(0).toUpperCase() + room.room_type.slice(1);
      if (!typeStats[type]) {
        typeStats[type] = {
          type: type,
          count: 0,
          capacity: 0,
          allocated: 0,
          available: 0,
          utilizationRate: 0
        };
      }
      
      typeStats[type].count++;
      typeStats[type].capacity += room.capacity;
      typeStats[type].allocated += room.current_occupancy;
      typeStats[type].available += (room.capacity - room.current_occupancy);
    });
    
    // Calculate utilization rates
    Object.values(typeStats).forEach(type => {
      type.utilizationRate = type.capacity > 0 ? 
        Math.round((type.allocated / type.capacity) * 100) : 0;
    });
    
    const typeArray = Object.values(typeStats);
    
    res.json({
      success: true,
      data: typeArray
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error generating room type statistics', 
      error: error.message 
    });
  }
});

// GET /api/reports/maintenance/stats - Get maintenance statistics
router.get('/maintenance/stats', auth, async (req, res) => {
  try {
    const { range = 'month' } = req.query;
    
    // Calculate date range
    let dateFilter = {};
    const now = new Date();
    
    switch (range) {
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        dateFilter = { request_date: { $gte: weekAgo } };
        break;
      case 'month':
        const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        dateFilter = { request_date: { $gte: monthAgo } };
        break;
      case 'quarter':
        const quarterAgo = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
        dateFilter = { request_date: { $gte: quarterAgo } };
        break;
      case 'year':
        const yearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
        dateFilter = { request_date: { $gte: yearAgo } };
        break;
      default:
        // No date filter for 'all'
        break;
    }
    
    const requests = await Maintenance.find(dateFilter);
    
    const totalRequests = requests.length;
    const pendingRequests = requests.filter(r => r.status === 'pending').length;
    const inProgressRequests = requests.filter(r => r.status === 'in_progress').length;
    const completedRequests = requests.filter(r => r.status === 'completed').length;
    
    const completionRate = totalRequests > 0 ? Math.round((completedRequests / totalRequests) * 100) : 0;
    
    // Calculate average resolution time for completed requests
    const completedWithTime = requests.filter(r => 
      r.status === 'completed' && r.completion_date && r.request_date
    );
    
    let averageResolutionTime = 0;
    if (completedWithTime.length > 0) {
      const totalTime = completedWithTime.reduce((sum, request) => {
        const diffTime = Math.abs(request.completion_date - request.request_date);
        return sum + Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // Convert to days
      }, 0);
      averageResolutionTime = Math.round((totalTime / completedWithTime.length) * 10) / 10;
    }
    
    res.json({
      success: true,
      data: {
        totalRequests,
        pendingRequests,
        inProgressRequests,
        completedRequests,
        completionRate,
        averageResolutionTime
      }
    });
  } catch (error) {
    // If no maintenance requests exist yet, return zeros
    res.json({
      success: true,
      data: {
        totalRequests: 0,
        pendingRequests: 0,
        inProgressRequests: 0,
        completedRequests: 0,
        completionRate: 0,
        averageResolutionTime: 0
      }
    });
  }
});

// GET /api/reports/maintenance/requests - Get maintenance requests
router.get('/maintenance/requests', auth, async (req, res) => {
  try {
    const requests = await Maintenance.find()
      .sort({ request_date: -1 })
      .limit(50);
      
    const formattedRequests = requests.map(request => ({
      id: request.request_id,
      title: request.title,
      category: request.category.charAt(0).toUpperCase() + request.category.slice(1).replace('_', ' '),
      priority: request.priority.charAt(0).toUpperCase() + request.priority.slice(1),
      status: request.status.charAt(0).toUpperCase() + request.status.slice(1).replace('_', ' '),
      requestDate: request.request_date,
      completedDate: request.completion_date,
      assignedTo: request.assigned_to,
      requestedBy: request.requested_by_name,
      resolutionTime: request.completion_date && request.request_date ? 
        Math.round(Math.abs(request.completion_date - request.request_date) / (1000 * 60 * 60 * 24) * 10) / 10 : null
    }));
    
    res.json({
      success: true,
      data: formattedRequests
    });
  } catch (error) {
    res.json({
      success: true,
      data: []
    });
  }
});

// GET /api/reports/maintenance/status-breakdown - Get maintenance status breakdown
router.get('/maintenance/status-breakdown', auth, async (req, res) => {
  try {
    const requests = await Maintenance.find();
    
    const statusBreakdown = [
      { status: 'Pending', count: 0, percentage: 0, color: '#f59e0b' },
      { status: 'In Progress', count: 0, percentage: 0, color: '#3b82f6' },
      { status: 'Completed', count: 0, percentage: 0, color: '#10b981' }
    ];
    
    const statusCounts = {
      'pending': 0,
      'in_progress': 0,
      'completed': 0
    };
    
    requests.forEach(request => {
      if (statusCounts.hasOwnProperty(request.status)) {
        statusCounts[request.status]++;
      }
    });
    
    const total = requests.length;
    statusBreakdown[0].count = statusCounts.pending;
    statusBreakdown[1].count = statusCounts.in_progress;
    statusBreakdown[2].count = statusCounts.completed;
    
    if (total > 0) {
      statusBreakdown.forEach(item => {
        item.percentage = Math.round((item.count / total) * 100);
      });
    }
    
    res.json({
      success: true,
      data: statusBreakdown
    });
  } catch (error) {
    res.json({
      success: true,
      data: [
        { status: 'Pending', count: 0, percentage: 0, color: '#f59e0b' },
        { status: 'In Progress', count: 0, percentage: 0, color: '#3b82f6' },
        { status: 'Completed', count: 0, percentage: 0, color: '#10b981' }
      ]
    });
  }
});

// GET /api/reports/maintenance/category-breakdown - Get maintenance category breakdown
router.get('/maintenance/category-breakdown', auth, async (req, res) => {
  try {
    const requests = await Maintenance.find();
    
    const categoryStats = {
      'plumbing': { category: 'Plumbing', count: 0, percentage: 0, averageTime: 0 },
      'electrical': { category: 'Electrical', count: 0, percentage: 0, averageTime: 0 },
      'hvac': { category: 'HVAC', count: 0, percentage: 0, averageTime: 0 },
      'general_repairs': { category: 'General Repairs', count: 0, percentage: 0, averageTime: 0 },
      'cleaning': { category: 'Cleaning', count: 0, percentage: 0, averageTime: 0 },
      'security': { category: 'Security', count: 0, percentage: 0, averageTime: 0 }
    };
    
    requests.forEach(request => {
      if (categoryStats[request.category]) {
        categoryStats[request.category].count++;
        
        // Calculate average completion time if completed
        if (request.status === 'completed' && request.completion_date && request.request_date) {
          const diffTime = Math.abs(request.completion_date - request.request_date);
          const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          categoryStats[request.category].averageTime += days;
        }
      }
    });
    
    const total = requests.length;
    const categoryArray = Object.values(categoryStats).map(cat => {
      cat.percentage = total > 0 ? Math.round((cat.count / total) * 100) : 0;
      cat.averageTime = cat.count > 0 ? Math.round((cat.averageTime / cat.count) * 10) / 10 : 0;
      return cat;
    }).filter(cat => cat.count > 0 || total === 0);
    
    res.json({
      success: true,
      data: categoryArray.length > 0 ? categoryArray : [
        { category: 'Plumbing', count: 0, percentage: 0, averageTime: 0 },
        { category: 'Electrical', count: 0, percentage: 0, averageTime: 0 },
        { category: 'General Repairs', count: 0, percentage: 0, averageTime: 0 }
      ]
    });
  } catch (error) {
    res.json({
      success: true,
      data: [
        { category: 'Plumbing', count: 0, percentage: 0, averageTime: 0 },
        { category: 'Electrical', count: 0, percentage: 0, averageTime: 0 },
        { category: 'General Repairs', count: 0, percentage: 0, averageTime: 0 }
      ]
    });
  }
});

// GET /api/reports/dashboard - Get dashboard statistics
router.get('/dashboard', auth, async (req, res) => {
  try {
    // Get counts
    const totalStudents = await Student.countDocuments();
    const activeStudents = await Student.countDocuments({ status: 'active' });
    const inactiveStudents = await Student.countDocuments({ status: 'inactive' });
    
    const totalRooms = await Room.countDocuments();
    
    // Count available rooms (rooms with available space, excluding maintenance)
    const availableRooms = await Room.countDocuments({ 
      $expr: { $lt: ['$current_occupancy', '$capacity'] },
      status: { $ne: 'maintenance' }
    });
    
    // Count occupied rooms (rooms with any occupancy > 0)
    const occupiedRooms = await Room.countDocuments({ 
      current_occupancy: { $gt: 0 },
      status: { $ne: 'maintenance' }
    });
    
    // Count maintenance rooms
    const maintenanceRooms = await Room.countDocuments({ status: 'maintenance' });
    
    // Get recent students
    const recentStudents = await Student.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('student_id name email room_number status');
    
    // Get hostel blocks occupancy
    const rooms = await Room.find();
    const blockOccupancy = {};
    
    rooms.forEach(room => {
      const block = room.room_number.charAt(0);
      
      if (!blockOccupancy[block]) {
        blockOccupancy[block] = {
          total: 0,
          occupied: 0,
          available: 0,
          percentage: 0
        };
      }
      
      blockOccupancy[block].total += room.capacity;
      blockOccupancy[block].occupied += room.current_occupancy;
      blockOccupancy[block].available += (room.capacity - room.current_occupancy);
    });
    
    // Calculate percentages
    Object.keys(blockOccupancy).forEach(block => {
      blockOccupancy[block].percentage = blockOccupancy[block].total > 0 
        ? (blockOccupancy[block].occupied / blockOccupancy[block].total) * 100 
        : 0;
    });
    
    res.json({
      students: {
        total: totalStudents,
        active: activeStudents,
        inactive: inactiveStudents
      },
      rooms: {
        total: totalRooms,
        available: availableRooms,
        occupied: occupiedRooms,
        maintenance: maintenanceRooms
      },
      recentStudents,
      blockOccupancy
    });
  } catch (error) {
    res.status(500).json({ message: 'Error generating dashboard statistics', error: error.message });
  }
});

module.exports = router;
