import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Button from '../../components/ui/Button';
import SearchBar from '../../components/ui/SearchBar';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import RoomTable from './components/RoomTable';
import RoomStats from './components/RoomStats';
import AddRoomModal from './components/AddRoomModal';
import EditRoomModal from './components/EditRoomModal';
import DeleteConfirmModal from './components/DeleteConfirmModal';

const RoomManagement = () => {
  const navigate = useNavigate();
  const { apiRequest } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    room_type: '',
    floor: '',
    availability: ''
  });
  
  // Room data
  const [rooms, setRooms] = useState([]);
  const [filteredRooms, setFilteredRooms] = useState([]);
  const [roomStats, setRoomStats] = useState(null);
  const [pagination, setPagination] = useState({
    current_page: 1,
    total_pages: 1,
    total_rooms: 0
  });
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  
  // Fetch rooms data
  const fetchRooms = async (page = 1) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const queryParams = new URLSearchParams({
        page,
        limit: 20,
        search: searchQuery,
        ...filters
      });
      
      const result = await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/rooms?${queryParams}`);
      
      setRooms(result.data.rooms);
      setFilteredRooms(result.data.rooms);
      setPagination(result.data.pagination);
    } catch (error) {
      console.error('Error fetching rooms:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Fetch room statistics
  const fetchRoomStats = async () => {
    try {
      const result = await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/rooms/stats`);
      setRoomStats(result.data);
    } catch (error) {
      console.error('Error fetching room stats:', error);
    }
  };
  
  useEffect(() => {
    fetchRooms();
    fetchRoomStats();
  }, [searchQuery, filters]);
  
  const handleSearch = (query) => {
    setSearchQuery(query);
  };
  
  const handleFilterChange = (filterKey, value) => {
    setFilters(prev => ({
      ...prev,
      [filterKey]: value
    }));
  };
  
  const handleAddRoom = () => {
    setShowAddModal(true);
  };
  
  const handleEditRoom = (room) => {
    setSelectedRoom(room);
    setShowEditModal(true);
  };
  
  const handleDeleteRoom = (room) => {
    setSelectedRoom(room);
    setShowDeleteModal(true);
  };
  
  const handleViewRoom = (room) => {
    navigate(`/room-detail/${room._id}`);
  };
  
  const onRoomAdded = () => {
    setShowAddModal(false);
    fetchRooms();
    fetchRoomStats();
  };
  
  const onRoomUpdated = () => {
    setShowEditModal(false);
    setSelectedRoom(null);
    fetchRooms();
    fetchRoomStats();
  };
  
  const onRoomDeleted = () => {
    setShowDeleteModal(false);
    setSelectedRoom(null);
    fetchRooms();
    fetchRoomStats();
  };
  
  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Room Management', path: '/room-management' }
  ];
  
  const filterOptions = [
    {
      key: 'status',
      label: 'Status',
      options: [
        { value: '', label: 'All Status' },
        { value: 'available', label: 'Available' },
        { value: 'maintenance', label: 'Maintenance' },
      ]
    },
    {
      key: 'room_type',
      label: 'Room Type',
      options: [
        { value: '', label: 'All Types' },
        { value: 'single', label: 'Single' },
        { value: 'double', label: 'Double' },
        { value: 'triple', label: 'Triple' },
        { value: 'quad', label: 'Quad' }
      ]
    },
    {
      key: 'availability',
      label: 'Availability',
      options: [
        { value: '', label: 'All Rooms' },
        { value: 'available', label: 'Has Space' },
        { value: 'full', label: 'Full Capacity' }
      ]
    }
  ];
  
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Breadcrumb items={breadcrumbItems} />
          
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Room Management</h1>
              <p className="text-muted-foreground">Manage hostel rooms, capacity, and assignments</p>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                iconName="RefreshCw"
                iconPosition="left"
                iconSize={16}
                onClick={() => {
                  fetchRooms();
                  fetchRoomStats();
                }}
                disabled={isLoading}
              >
                {isLoading ? 'Refreshing...' : 'Refresh'}
              </Button>
              <Button
                variant="default"
                iconName="Plus"
                iconPosition="left"
                iconSize={16}
                onClick={handleAddRoom}
              >
                Add New Room
              </Button>
            </div>
          </div>
          
          {/* Room Statistics */}
          {roomStats && <RoomStats stats={roomStats} />}
          
          {/* Search and Filters */}
          <div className="bg-card border border-border rounded-lg p-6 mb-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
              <div className="flex-1 lg:mr-4">
                <SearchBar
                  onSearch={handleSearch}
                  placeholder="Search rooms by number, description..."
                  showAdvancedFilters={false}
                />
              </div>
              
              <div className="flex items-center space-x-3">
                {filterOptions.map((filter) => (
                  <div key={filter.key} className="min-w-[140px]">
                    <select
                      value={filters[filter.key]}
                      onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-lg bg-input text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      {filter.options.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setFilters({
                    status: '',
                    room_type: '',
                    floor: '',
                    availability: ''
                  })}
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </div>
          
          {/* Room Table */}
          {error ? (
            <div className="bg-error/10 border border-error/30 text-error p-4 rounded-lg">
              <h3 className="font-medium">Error Loading Rooms</h3>
              <p>{error}</p>
              <Button 
                variant="outline" 
                className="mt-2" 
                size="sm"
                onClick={() => fetchRooms()}
              >
                Try Again
              </Button>
            </div>
          ) : (
            <RoomTable
              rooms={filteredRooms}
              isLoading={isLoading}
              onEdit={handleEditRoom}
              onDelete={handleDeleteRoom}
              onView={handleViewRoom}
            />
          )}
          
          {/* Pagination */}
          {pagination.total_pages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-muted-foreground">
                Showing {rooms.length} of {pagination.total_rooms} rooms
              </div>
              
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.current_page === 1}
                  onClick={() => fetchRooms(pagination.current_page - 1)}
                >
                  Previous
                </Button>
                
                <span className="px-3 py-2 text-sm">
                  Page {pagination.current_page} of {pagination.total_pages}
                </span>
                
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.has_next}
                  onClick={() => fetchRooms(pagination.current_page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
      
      {/* Modals */}
      <AddRoomModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onRoomAdded={onRoomAdded}
      />
      
      <EditRoomModal
        isOpen={showEditModal}
        room={selectedRoom}
        onClose={() => {
          setShowEditModal(false);
          setSelectedRoom(null);
        }}
        onRoomUpdated={onRoomUpdated}
      />
      
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        room={selectedRoom}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedRoom(null);
        }}
        onRoomDeleted={onRoomDeleted}
      />
      
      <LoadingOverlay isVisible={isLoading} message="Loading rooms..." />
    </div>
  );
};

export default RoomManagement;
