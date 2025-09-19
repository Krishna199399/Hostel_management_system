import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';
import LoadingOverlay from '../../components/ui/LoadingOverlay';

const RoomDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { apiRequest } = useAuth();
  const [room, setRoom] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRoomDetail();
  }, [id]);

  const fetchRoomDetail = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const result = await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/rooms/${id}`);
      setRoom(result.data.room);
    } catch (error) {
      console.error('Error fetching room detail:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusStyles = {
      available: 'bg-success/10 text-success border-success/30',
      occupied: 'bg-warning/10 text-warning border-warning/30',
      maintenance: 'bg-error/10 text-error border-error/30',
      reserved: 'bg-primary/10 text-primary border-primary/30'
    };

    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium border ${statusStyles[status] || 'bg-muted text-muted-foreground border-border'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getOccupancyInfo = (current, capacity) => {
    const percentage = (current / capacity) * 100;
    let colorClass = 'text-success';
    
    if (percentage >= 100) {
      colorClass = 'text-error';
    } else if (percentage >= 80) {
      colorClass = 'text-warning';
    }

    return { percentage, colorClass };
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Room Management', path: '/room-management' },
    { label: room ? `Room ${room.room_number}` : 'Room Detail' }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <LoadingOverlay isVisible={true} message="Loading room details..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-16">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="bg-error/10 border border-error/30 text-error p-6 rounded-lg text-center">
              <div className="w-16 h-16 bg-error/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon name="AlertTriangle" size={32} />
              </div>
              <h3 className="text-lg font-medium mb-2">Error Loading Room</h3>
              <p className="mb-4">{error}</p>
              <div className="flex gap-3 justify-center">
                <Button variant="outline" onClick={() => navigate('/room-management')}>
                  Back to Rooms
                </Button>
                <Button onClick={fetchRoomDetail}>
                  Try Again
                </Button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-16">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon name="Home" size={32} className="text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">Room Not Found</h3>
              <p className="text-muted-foreground mb-4">The requested room could not be found.</p>
              <Button onClick={() => navigate('/room-management')}>
                Back to Rooms
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const occupancyInfo = getOccupancyInfo(room.current_occupancy, room.capacity);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Breadcrumb items={breadcrumbItems} />
          
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                <Icon name="Home" size={24} className="text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Room {room.room_number}</h1>
                <p className="text-muted-foreground">Floor {room.floor} • {room.room_type.charAt(0).toUpperCase() + room.room_type.slice(1)} Room</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={() => navigate('/room-management')}
                iconName="ArrowLeft"
                iconPosition="left"
                iconSize={16}
              >
                Back to Rooms
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Room Overview */}
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="text-xl font-semibold text-foreground mb-6">Room Overview</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Room Number</label>
                      <p className="text-lg font-semibold text-foreground">{room.room_number}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Floor</label>
                      <p className="text-lg font-semibold text-foreground">{room.floor}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Room Type</label>
                      <p className="text-lg font-semibold text-foreground capitalize">{room.room_type}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Capacity</label>
                      <p className="text-lg font-semibold text-foreground">{room.capacity} beds</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Current Occupancy</label>
                      <p className={`text-lg font-semibold ${occupancyInfo.colorClass}`}>
                        {room.current_occupancy} / {room.capacity}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Status</label>
                      <div className="mt-1">
                        {getStatusBadge(room.status)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Occupancy Bar */}
                <div className="mt-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-muted-foreground">Occupancy Rate</span>
                    <span className={`text-sm font-medium ${occupancyInfo.colorClass}`}>
                      {Math.round(occupancyInfo.percentage)}%
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full transition-all duration-500 ${
                        occupancyInfo.percentage >= 100 ? 'bg-error' : 
                        occupancyInfo.percentage >= 80 ? 'bg-warning' : 'bg-success'
                      }`}
                      style={{ width: `${Math.min(occupancyInfo.percentage, 100)}%` }}
                    />
                  </div>
                </div>

                {room.description && (
                  <div className="mt-6">
                    <label className="text-sm font-medium text-muted-foreground">Description</label>
                    <p className="mt-1 text-foreground">{room.description}</p>
                  </div>
                )}
              </div>

              {/* Students in Room */}
              <div className="bg-card border border-border rounded-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-foreground">Students in Room</h2>
                  {room.current_occupancy < room.capacity && (
                    <Button
                      variant="outline"
                      size="sm"
                      iconName="Plus"
                      iconPosition="left"
                      iconSize={14}
                    >
                      Assign Student
                    </Button>
                  )}
                </div>
                
                {room.students && room.students.length > 0 ? (
                  <div className="space-y-4">
                    {room.students.map((student) => (
                      <div key={student._id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <Icon name="User" size={16} className="text-primary" />
                          </div>
                          <div>
                            <h3 className="font-medium text-foreground">{student.name}</h3>
                            <p className="text-sm text-muted-foreground">ID: {student.student_id}</p>
                            <p className="text-xs text-muted-foreground">{student.email}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            student.status === 'active' ? 'bg-success/10 text-success' :
                            student.status === 'inactive' ? 'bg-error/10 text-error' :
                            'bg-warning/10 text-warning'
                          }`}>
                            {student.status}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/student-detail/${student._id}`)}
                            iconName="ExternalLink"
                            iconSize={14}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Icon name="Users" size={32} className="text-muted-foreground" />
                    </div>
                    <h3 className="font-medium text-foreground mb-1">No Students Assigned</h3>
                    <p className="text-sm text-muted-foreground">This room is currently empty.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Amenities */}
              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Amenities</h3>
                {room.amenities && room.amenities.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {room.amenities.map((amenity, index) => (
                      <span
                        key={index}
                        className="inline-block px-3 py-1 text-sm bg-muted/50 text-foreground rounded-full border border-border"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No amenities listed</p>
                )}
              </div>

              {/* Quick Actions section removed */}

              {/* Room Info */}
              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Room Information</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Created:</span>
                    <span className="text-foreground">
                      {new Date(room.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Last Updated:</span>
                    <span className="text-foreground">
                      {new Date(room.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Room ID:</span>
                    <span className="text-foreground font-mono text-xs">{room._id}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default RoomDetail;
