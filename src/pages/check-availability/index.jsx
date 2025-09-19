import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Icon from '../../components/AppIcon';
import SearchBar from '../../components/ui/SearchBar';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import { useAuth } from '../../contexts/AuthContext';

const CheckAvailability = () => {
  const navigate = useNavigate();
  const { apiRequest } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBlock, setSelectedBlock] = useState('all');
  const [selectedRoomType, setSelectedRoomType] = useState('all');
  const [selectedPriceRange, setSelectedPriceRange] = useState('all');
  const [selectedOccupancyStatus, setSelectedOccupancyStatus] = useState('all');
  const [selectedAmenity, setSelectedAmenity] = useState('all');
  const [availableRooms, setAvailableRooms] = useState([]);
  const [allRooms, setAllRooms] = useState([]);
  const [availableAmenities, setAvailableAmenities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastRefresh, setLastRefresh] = useState(null);
  const [analytics, setAnalytics] = useState({
    totalBeds: 0,
    availableBeds: 0,
    occupiedBeds: 0,
    occupancyRate: 0,
    roomTypeDistribution: [],
    blockDistribution: []
  });

  const blocks = ['all', 'A', 'B', 'C', 'D'];
  const roomTypes = ['all', 'Single', 'Double', 'Triple'];
  const priceRanges = [
    { value: 'all', label: 'All Prices' },
    { value: '0-700', label: 'Under ₹700' },
    { value: '700-1000', label: '₹700 - ₹1000' },
    { value: '1000-1300', label: '₹1000 - ₹1300' },
    { value: '1300+', label: 'Above ₹1300' }
  ];
  const occupancyStatuses = [
    { value: 'all', label: 'All Statuses' },
    { value: 'available', label: 'Fully Available' },
    { value: 'partial', label: 'Partially Occupied' }
  ];

  // Fetch rooms from API
  const fetchRooms = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError('');
    try {
      const response = await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/rooms/available`);
      
      let roomsData = [];
      if (response && response.success && response.data && response.data.rooms) {
        roomsData = response.data.rooms;
      } else if (response && Array.isArray(response)) {
        roomsData = response;
      } else {
        throw new Error('Invalid response format');
      }
      
      setAllRooms(roomsData);
      setAvailableRooms(filterRooms(roomsData)); // Apply current filters
      setLastRefresh(new Date());
      
      // Extract unique amenities
      const amenitiesSet = new Set();
      roomsData.forEach(room => {
        if (room.amenities && Array.isArray(room.amenities)) {
          room.amenities.forEach(amenity => amenitiesSet.add(amenity));
        }
      });
      setAvailableAmenities(Array.from(amenitiesSet).sort());
      
      // Calculate analytics
      calculateAnalytics(roomsData);
      
      // Success message for manual refresh
      if (!showLoading && roomsData.length > 0) {
        // Could add a toast notification here
        console.log('Room data refreshed successfully');
      }
      
    } catch (err) {
      console.error('Error fetching rooms:', err);
      const errorMessage = err.message || 'Unable to load rooms. Please try again later.';
      setError(errorMessage);
      
      // Only clear data if this is the initial load
      if (allRooms.length === 0) {
        setAllRooms([]);
        setAvailableRooms([]);
      }
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  // Refresh data manually
  const refreshData = async () => {
    await fetchRooms(false); // Don't show loading spinner for refresh
  };

  // Filter with current rooms data
  const filterRoomsWithData = (roomsData = allRooms) => {
    let filtered = roomsData;

    if (searchTerm) {
      filtered = filtered.filter(room => 
        (room.room_number && room.room_number.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (room.room_type && room.room_type.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (room.amenities && room.amenities.some(amenity => amenity.toLowerCase().includes(searchTerm.toLowerCase()))) ||
        (room.description && room.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (selectedBlock !== 'all') {
      filtered = filtered.filter(room => getBlockFromRoomNumber(room.room_number) === selectedBlock);
    }

    if (selectedRoomType !== 'all') {
      filtered = filtered.filter(room => room.room_type && room.room_type.toLowerCase() === selectedRoomType.toLowerCase());
    }

    if (selectedPriceRange !== 'all') {
      filtered = filtered.filter(room => filterByPriceRange(room, selectedPriceRange));
    }

    if (selectedOccupancyStatus !== 'all') {
      if (selectedOccupancyStatus === 'available') {
        filtered = filtered.filter(room => room.current_occupancy === 0);
      } else if (selectedOccupancyStatus === 'partial') {
        filtered = filtered.filter(room => room.current_occupancy > 0 && room.current_occupancy < room.capacity);
      }
    }

    if (selectedAmenity !== 'all') {
      filtered = filtered.filter(room => 
        room.amenities && room.amenities.includes(selectedAmenity)
      );
    }

    // Only show rooms that have available beds (excluding maintenance)
    filtered = filtered.filter(room => 
      room.status !== 'maintenance' && 
      room.current_occupancy < room.capacity
    );

    return filtered;
  };

  // Calculate room availability status
  const getRoomStatus = (room) => {
    if (room.status === 'maintenance') return 'Maintenance';
    if (room.current_occupancy === 0) return 'Available';
    if (room.current_occupancy < room.capacity) return 'Partially Occupied';
    if (room.current_occupancy >= room.capacity) return 'Full';
    return 'Available';
  };

  // Calculate available beds
  const getAvailableBeds = (room) => {
    return Math.max(0, room.capacity - room.current_occupancy);
  };

  // Extract block from room number
  const getBlockFromRoomNumber = (roomNumber) => {
    if (!roomNumber) return 'N/A';
    const match = roomNumber.match(/^([A-Za-z])/); 
    return match ? match[1].toUpperCase() : roomNumber.charAt(0).toUpperCase();
  };

  // Filter rooms based on price range
  const filterByPriceRange = (room, priceRange) => {
    if (priceRange === 'all' || !room.monthly_rent) return true;
    
    const price = room.monthly_rent;
    switch (priceRange) {
      case '0-700':
        return price < 700;
      case '700-1000':
        return price >= 700 && price <= 1000;
      case '1000-1300':
        return price >= 1000 && price <= 1300;
      case '1300+':
        return price > 1300;
      default:
        return true;
    }
  };

  // Filter rooms based on search criteria
  const filterRooms = (roomsData = allRooms) => {
    return filterRoomsWithData(roomsData);
  };

  const searchRooms = () => {
    if (allRooms.length === 0) {
      fetchRooms();
    } else {
      setLoading(true);
      setTimeout(() => {
        setAvailableRooms(filterRooms());
        setLoading(false);
      }, 300);
    }
  };

  // Auto-refresh every 30 seconds when component is active
  useEffect(() => {
    if (allRooms.length === 0) return;
    
    const interval = setInterval(() => {
      refreshData();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [allRooms.length]);

  useEffect(() => {
    fetchRooms();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Available':
        return 'text-green-600 bg-green-100';
      case 'Partially Occupied':
        return 'text-orange-600 bg-orange-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getRoomTypeIcon = (type) => {
    if (!type) return 'home';
    switch (type.toLowerCase()) {
      case 'single':
        return 'user';
      case 'double':
        return 'users';
      case 'triple':
      case 'quad':
        return 'users';
      default:
        return 'home';
    }
  };

  // Format room type for display
  const formatRoomType = (type) => {
    if (!type) return 'Unknown';
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  // Calculate analytics for all rooms
  const calculateAnalytics = (roomsData) => {
    if (!roomsData || roomsData.length === 0) {
      setAnalytics({
        totalBeds: 0,
        availableBeds: 0,
        occupiedBeds: 0,
        occupancyRate: 0,
        roomTypeDistribution: [],
        blockDistribution: []
      });
      return;
    }

    const totalBeds = roomsData.reduce((sum, room) => sum + (room.capacity || 0), 0);
    const occupiedBeds = roomsData.reduce((sum, room) => sum + (room.current_occupancy || 0), 0);
    const availableBeds = totalBeds - occupiedBeds;
    const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    // Room type distribution
    const typeDistribution = {};
    roomsData.forEach(room => {
      const type = formatRoomType(room.room_type || 'unknown');
      if (!typeDistribution[type]) {
        typeDistribution[type] = { rooms: 0, beds: 0, available: 0 };
      }
      typeDistribution[type].rooms += 1;
      typeDistribution[type].beds += room.capacity || 0;
      typeDistribution[type].available += getAvailableBeds(room);
    });

    const roomTypeDistribution = Object.entries(typeDistribution).map(([type, data]) => ({
      type,
      ...data
    }));

    // Block distribution
    const blockDistribution = {};
    roomsData.forEach(room => {
      const block = getBlockFromRoomNumber(room.room_number) || 'Unknown';
      if (!blockDistribution[block]) {
        blockDistribution[block] = { rooms: 0, beds: 0, available: 0 };
      }
      blockDistribution[block].rooms += 1;
      blockDistribution[block].beds += room.capacity || 0;
      blockDistribution[block].available += getAvailableBeds(room);
    });

    const blockDistributionArray = Object.entries(blockDistribution).map(([block, data]) => ({
      block,
      ...data
    }));

    setAnalytics({
      totalBeds,
      availableBeds,
      occupiedBeds,
      occupancyRate,
      roomTypeDistribution,
      blockDistribution: blockDistributionArray
    });
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Check Availability', path: '/check-availability' }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Breadcrumb items={breadcrumbItems} />
          
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground">Check Room Availability</h1>
            <p className="text-muted-foreground">Find and reserve available rooms and beds</p>
          </div>

        {/* Analytics Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Beds</p>
                <p className="text-2xl font-bold text-foreground">{analytics.totalBeds}</p>
              </div>
              <Icon name="bed" size={24} className="text-blue-600" />
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Available Beds</p>
                <p className="text-2xl font-bold text-green-600">{analytics.availableBeds}</p>
              </div>
              <Icon name="check-circle" size={24} className="text-green-600" />
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Occupied Beds</p>
                <p className="text-2xl font-bold text-orange-600">{analytics.occupiedBeds}</p>
              </div>
              <Icon name="users" size={24} className="text-orange-600" />
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Occupancy Rate</p>
                <p className="text-2xl font-bold text-blue-600">{analytics.occupancyRate}%</p>
              </div>
              <Icon name="bar-chart" size={24} className="text-blue-600" />
            </div>
          </div>
        </div>

        {/* Distribution Analytics */}
        {(analytics.roomTypeDistribution.length > 0 || analytics.blockDistribution.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Room Type Distribution */}
            {analytics.roomTypeDistribution.length > 0 && (
              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Room Type Distribution</h3>
                <div className="space-y-3">
                  {analytics.roomTypeDistribution.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Icon name={getRoomTypeIcon(item.type)} size={16} className="text-blue-600" />
                        <span className="text-sm font-medium text-foreground">{item.type}</span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm">
                        <span className="text-muted-foreground">{item.rooms} rooms</span>
                        <span className="text-green-600">{item.available} available</span>
                        <span className="text-muted-foreground">/ {item.beds} beds</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Block Distribution */}
            {analytics.blockDistribution.length > 0 && (
              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Block Distribution</h3>
                <div className="space-y-3">
                  {analytics.blockDistribution.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">
                          <span className="text-xs font-bold text-blue-600">{item.block}</span>
                        </div>
                        <span className="text-sm font-medium text-foreground">Block {item.block}</span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm">
                        <span className="text-muted-foreground">{item.rooms} rooms</span>
                        <span className="text-green-600">{item.available} available</span>
                        <span className="text-muted-foreground">/ {item.beds} beds</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

          {/* Results Summary */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-foreground">
                {availableRooms.length} Available {availableRooms.length === 1 ? 'Room' : 'Rooms'}
              </h2>
              {lastRefresh && (
                <p className="text-sm text-muted-foreground mt-1">
                  Last updated: {lastRefresh.toLocaleTimeString()}
                </p>
              )}
            </div>
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                Available
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-orange-500 rounded-full mr-2"></div>
                Partially Occupied
              </div>
            </div>
          </div>

        {/* Room Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Icon name="loader" size={32} className="animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-muted-foreground">Searching for available rooms...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {availableRooms.map((room) => (
              <div key={room.id} className="bg-card border border-border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                {/* Room Header */}
                <div className="p-4 border-b border-border">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Icon name={getRoomTypeIcon(room.room_type)} size={20} className="text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">Room {room.room_number}</h3>
                        <p className="text-sm text-muted-foreground">Block {getBlockFromRoomNumber(room.room_number)} • Floor {room.floor}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(getRoomStatus(room))}`}>
                      {getRoomStatus(room)}
                    </span>
                  </div>
                </div>

                {/* Room Details */}
                <div className="p-4 space-y-4">
                  {/* Capacity and Availability */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Type</p>
                        <p className="font-semibold text-foreground">{formatRoomType(room.room_type)}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Available</p>
                        <p className="font-semibold text-green-600">{getAvailableBeds(room)}/{room.capacity}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Occupied</p>
                        <p className="font-semibold text-orange-600">{room.current_occupancy}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Monthly Rent</p>
                      <p className="text-xl font-bold text-blue-600">₹{room.monthly_rent || 'N/A'}</p>
                    </div>
                  </div>

                  {/* Amenities */}
                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">Amenities</p>
                    <div className="flex flex-wrap gap-1">
                      {(room.amenities && room.amenities.length > 0) ? room.amenities.map((amenity, index) => (
                        <span 
                          key={index} 
                          className="px-2 py-1 bg-muted text-muted-foreground text-xs rounded-md"
                        >
                          {amenity}
                        </span>
                      )) : (
                        <span className="text-xs text-muted-foreground">No amenities listed</span>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-2 pt-2">
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => navigate(`/room-detail/${room._id}`)}
                    >
                      <Icon name="eye" size={16} className="mr-2" />
                      View Details
                    </Button>
                    <Button 
                      className="flex-1"
                      onClick={() => navigate(`/add-new-student?roomId=${room._id}`)}
                      disabled={getAvailableBeds(room) === 0}
                    >
                      <Icon name="plus" size={16} className="mr-2" />
                      {getAvailableBeds(room) === 0 ? 'Full' : 'Reserve Bed'}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
            <div className="flex items-center mb-4">
              <Icon name="alert-circle" size={20} className="text-red-600 mr-3" />
              <h3 className="text-lg font-semibold text-red-800">Error Loading Rooms</h3>
            </div>
            <p className="text-red-700 mb-4">{error}</p>
            <div className="flex space-x-3">
              <Button 
                variant="outline"
                onClick={() => fetchRooms()}
                disabled={loading}
              >
                <Icon name="refresh-cw" size={16} className="mr-2" />
                Try Again
              </Button>
              <Button 
                variant="outline"
                onClick={() => setError('')}
              >
                Dismiss
              </Button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && availableRooms.length === 0 && allRooms.length > 0 && (
          <div className="text-center py-12">
            <Icon name="search" size={48} className="text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Rooms Found</h3>
            <p className="text-muted-foreground mb-6">
              No rooms match your current search criteria. Try adjusting your filters.
            </p>
            <Button 
              variant="outline"
              onClick={() => {
                setSearchTerm('');
                setSelectedBlock('all');
                setSelectedRoomType('all');
                setSelectedPriceRange('all');
                setSelectedOccupancyStatus('all');
                setSelectedAmenity('all');
                searchRooms();
              }}
            >
              Clear All Filters
            </Button>
          </div>
        )}

        {/* No Data State */}
        {!loading && !error && allRooms.length === 0 && (
          <div className="text-center py-12">
            <Icon name="home" size={48} className="text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Rooms Available</h3>
            <p className="text-muted-foreground mb-6">
              There are currently no available rooms in the system.
            </p>
            <div className="flex justify-center space-x-3">
              <Button 
                variant="outline"
                onClick={() => fetchRooms()}
              >
                <Icon name="refresh-cw" size={16} className="mr-2" />
                Refresh
              </Button>
              <Button 
                onClick={() => navigate('/room-management')}
              >
                <Icon name="plus" size={16} className="mr-2" />
                Add Rooms
              </Button>
            </div>
          </div>
        )}

        </div>
      </main>
    </div>
  );
};

export default CheckAvailability;
