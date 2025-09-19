import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';
import { useAuth } from '../../../contexts/AuthContext';

const RoomManagementCard = () => {
  const navigate = useNavigate();
  const { apiRequest } = useAuth();
  const [roomData, setRoomData] = useState({
    totalRooms: 0,
    availableRooms: 0,
    maintenanceRooms: 0,
    fullyOccupiedRooms: 0,
    totalCapacity: 0,
    assignedBeds: 0,
    availableBeds: 0,
    occupancyRate: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [recentRooms, setRecentRooms] = useState([]);

  useEffect(() => {
    fetchRoomData();
  }, []);

  const fetchRoomData = async () => {
    try {
      setIsLoading(true);
      const result = await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/rooms/stats`);
      
      const data = result.data;
      const assignedBeds = data.capacity?.total_capacity - (data.capacity?.available_spaces || 0) || 0;
      const occupancyRate = data.capacity?.total_capacity > 0 
        ? Math.round((assignedBeds / data.capacity.total_capacity) * 100) 
        : 0;

      // Calculate fully occupied rooms (total - available - maintenance)
      const fullyOccupiedRooms = Math.max(0, 
        (data.overview?.total || 0) - 
        (data.overview?.available || 0) - 
        (data.overview?.maintenance || 0)
      );

      setRoomData({
        totalRooms: data.overview?.total || 0,
        availableRooms: data.overview?.available || 0,
        maintenanceRooms: data.overview?.maintenance || 0,
        fullyOccupiedRooms,
        totalCapacity: data.capacity?.total_capacity || 0,
        assignedBeds,
        availableBeds: data.capacity?.available_spaces || 0,
        occupancyRate
      });

      // Fetch recent rooms
      const roomsResult = await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/rooms?limit=3&sort=created_at&order=desc`);
      setRecentRooms(roomsResult.data?.rooms || []);
    } catch (error) {
      console.error('Error fetching room data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return 'text-success';
      case 'maintenance': return 'text-error';
      case 'full': return 'text-warning';
      default: return 'text-muted-foreground';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'available': return 'CheckCircle';
      case 'maintenance': return 'Tool';
      case 'full': return 'Users';
      default: return 'Home';
    }
  };

  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-muted rounded w-48 mb-4"></div>
          <div className="grid grid-cols-2 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 bg-muted rounded"></div>
                <div className="h-6 bg-muted rounded w-16"></div>
              </div>
            ))}
          </div>
          <div className="h-2 bg-muted rounded mb-4"></div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-muted rounded"></div>
                <div className="flex-1 space-y-1">
                  <div className="h-4 bg-muted rounded w-24"></div>
                  <div className="h-3 bg-muted rounded w-16"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-1">Room Management</h3>
          <p className="text-sm text-muted-foreground">Overview of all rooms and capacity</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/room-management')}
          iconName="ExternalLink"
          iconSize={16}
        />
      </div>

      {/* Room Statistics Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-foreground">{roomData.totalRooms}</div>
          <div className="text-xs text-muted-foreground">Total Rooms</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-success">{roomData.availableRooms}</div>
          <div className="text-xs text-muted-foreground">Available</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-warning">{roomData.fullyOccupiedRooms}</div>
          <div className="text-xs text-muted-foreground">Fully Occupied</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-error">{roomData.maintenanceRooms}</div>
          <div className="text-xs text-muted-foreground">Maintenance</div>
        </div>
      </div>

      {/* Capacity Overview */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-foreground">Bed Occupancy</span>
          <span className="text-sm font-semibold text-foreground">{roomData.occupancyRate}%</span>
        </div>
        <div className="w-full bg-muted rounded-full h-2 mb-3">
          <div 
            className="bg-gradient-to-r from-primary to-primary/80 h-2 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(roomData.occupancyRate, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{roomData.assignedBeds} Assigned</span>
          <span>{roomData.availableBeds} Available</span>
          <span>{roomData.totalCapacity} Total</span>
        </div>
      </div>

      {/* Recent Rooms */}
      {recentRooms.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-foreground mb-3">Recent Rooms</h4>
          <div className="space-y-3">
            {recentRooms.map((room) => (
              <div key={room._id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Icon name={getStatusIcon(room.status)} size={14} className={getStatusColor(room.status)} />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">Room {room.room_number}</div>
                    <div className="text-xs text-muted-foreground">
                      Floor {room.floor} • {room.current_occupancy || 0}/{room.capacity} beds
                    </div>
                  </div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full bg-muted/50 ${getStatusColor(room.status)}`}>
                  {room.status.charAt(0).toUpperCase() + room.status.slice(1)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/add-new-room')}
          iconName="Plus"
          iconSize={14}
          className="w-full"
        >
          Add Room
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/room-management')}
          iconName="Settings"
          iconSize={14}
          className="w-full"
        >
          Manage All
        </Button>
      </div>
    </div>
  );
};

export default RoomManagementCard;
