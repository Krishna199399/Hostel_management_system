import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';
import LoadingOverlay from '../../components/ui/LoadingOverlay';

const OccupancyReport = () => {
  const { apiRequest } = useAuth();
  const navigate = useNavigate();
  
  const [isLoading, setIsLoading] = useState(false);
  const [occupancyData, setOccupancyData] = useState(null);
  const [roomDetails, setRoomDetails] = useState([]);
  const [floorData, setFloorData] = useState([]);
  const [timeRange, setTimeRange] = useState('current'); // current, week, month, year
  const [error, setError] = useState('');

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Reports', path: '/reports' },
    { label: 'Occupancy Report', path: '/reports/occupancy' }
  ];

  useEffect(() => {
    loadOccupancyData();
  }, [timeRange]);

  const loadOccupancyData = async () => {
    try {
      setIsLoading(true);
      setError('');

      // Fetch occupancy statistics from real API
      const [statsResponse, roomsResponse, floorsResponse] = await Promise.all([
        apiRequest(`/api/reports/rooms/occupancy-stats?range=${timeRange}`),
        apiRequest(`/api/reports/rooms/details`),
        apiRequest(`/api/reports/rooms/floor-stats`)
      ]);

      // Use real data
      if (statsResponse?.success) {
        setOccupancyData(statsResponse.data);
      } else {
        setOccupancyData(getMockOccupancyData());
      }
      
      if (roomsResponse?.success) {
        setRoomDetails(roomsResponse.data);
      } else {
        setRoomDetails(getMockRoomDetails());
      }
      
      if (floorsResponse?.success) {
        setFloorData(floorsResponse.data);
      } else {
        setFloorData(getMockFloorData());
      }

    } catch (error) {
      console.error('Error loading occupancy data:', error);
      setError('Failed to load occupancy data. Using sample data.');
      // Load mock data as fallback
      setOccupancyData(getMockOccupancyData());
      setRoomDetails(getMockRoomDetails());
      setFloorData(getMockFloorData());
    } finally {
      setIsLoading(false);
    }
  };

  const getMockOccupancyData = () => ({
    totalRooms: 50,
    occupiedRooms: 42,
    availableRooms: 6,
    maintenanceRooms: 2,
    occupancyPercentage: 84,
    availabilityPercentage: 12,
    maintenancePercentage: 4,
    totalBeds: 180,
    occupiedBeds: 155,
    availableBeds: 20,
    maintenanceBeds: 5,
    bedOccupancyPercentage: 86.1,
    averageRoomCapacity: 3.6,
    peakOccupancyTime: '8:00 PM - 10:00 PM',
    lowestOccupancyTime: '6:00 AM - 8:00 AM'
  });

  const getMockRoomDetails = () => [
    { id: 'R001', floor: 1, type: 'Single', capacity: 1, occupied: 1, status: 'Occupied', lastUpdated: '2024-08-17T10:30:00Z' },
    { id: 'R002', floor: 1, type: 'Double', capacity: 2, occupied: 2, status: 'Occupied', lastUpdated: '2024-08-17T09:15:00Z' },
    { id: 'R003', floor: 1, type: 'Triple', capacity: 3, occupied: 2, status: 'Partially Occupied', lastUpdated: '2024-08-17T11:45:00Z' },
    { id: 'R004', floor: 1, type: 'Double', capacity: 2, occupied: 0, status: 'Available', lastUpdated: '2024-08-16T14:20:00Z' },
    { id: 'R005', floor: 1, type: 'Single', capacity: 1, occupied: 0, status: 'Maintenance', lastUpdated: '2024-08-15T16:30:00Z' },
    { id: 'R101', floor: 2, type: 'Triple', capacity: 3, occupied: 3, status: 'Occupied', lastUpdated: '2024-08-17T08:00:00Z' },
    { id: 'R102', floor: 2, type: 'Quad', capacity: 4, occupied: 4, status: 'Occupied', lastUpdated: '2024-08-17T12:00:00Z' },
    { id: 'R103', floor: 2, type: 'Double', capacity: 2, occupied: 1, status: 'Partially Occupied', lastUpdated: '2024-08-17T07:30:00Z' },
    { id: 'R104', floor: 2, type: 'Triple', capacity: 3, occupied: 0, status: 'Available', lastUpdated: '2024-08-16T18:45:00Z' },
    { id: 'R105', floor: 2, type: 'Single', capacity: 1, occupied: 0, status: 'Maintenance', lastUpdated: '2024-08-14T10:15:00Z' }
  ];

  const getMockFloorData = () => [
    { floor: 1, totalRooms: 15, occupiedRooms: 12, availableRooms: 2, maintenanceRooms: 1, occupancyRate: 80 },
    { floor: 2, totalRooms: 18, occupiedRooms: 16, availableRooms: 1, maintenanceRooms: 1, occupancyRate: 88.9 },
    { floor: 3, totalRooms: 12, occupiedRooms: 10, availableRooms: 2, maintenanceRooms: 0, occupancyRate: 83.3 },
    { floor: 4, totalRooms: 5, occupiedRooms: 4, availableRooms: 1, maintenanceRooms: 0, occupancyRate: 80 }
  ];

  const exportReport = () => {
    const csvData = generateCSVData();
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `Occupancy_Report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generateCSVData = () => {
    let csv = 'Occupancy Report\n';
    csv += `Generated: ${new Date().toLocaleString()}\n`;
    csv += `Time Range: ${timeRange}\n\n`;
    
    csv += 'Overall Statistics\n';
    csv += 'Metric,Value\n';
    csv += `Total Rooms,${occupancyData?.totalRooms || 0}\n`;
    csv += `Occupied Rooms,${occupancyData?.occupiedRooms || 0}\n`;
    csv += `Available Rooms,${occupancyData?.availableRooms || 0}\n`;
    csv += `Maintenance Rooms,${occupancyData?.maintenanceRooms || 0}\n`;
    csv += `Occupancy Rate,${occupancyData?.occupancyPercentage || 0}%\n\n`;
    
    csv += 'Room Details\n';
    csv += 'Room ID,Floor,Type,Capacity,Occupied,Status,Last Updated\n';
    roomDetails.forEach(room => {
      csv += `${room.id},${room.floor},${room.type},${room.capacity},${room.occupied},${room.status},${new Date(room.lastUpdated).toLocaleString()}\n`;
    });
    
    return csv;
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'occupied': return 'bg-success/10 text-success';
      case 'partially occupied': return 'bg-warning/10 text-warning';
      case 'available': return 'bg-primary/10 text-primary';
      case 'maintenance': return 'bg-error/10 text-error';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  if (isLoading) {
    return <LoadingOverlay isVisible={true} message="Loading occupancy data..." />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Breadcrumb items={breadcrumbItems} />
          
          {/* Page Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Occupancy Report</h1>
              <p className="text-muted-foreground">Detailed analysis of hostel room occupancy and availability</p>
            </div>
            <div className="flex gap-3">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
              >
                <option value="current">Current Status</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
              </select>
              <Button
                variant="outline"
                onClick={exportReport}
                iconName="Download"
                iconPosition="left"
                iconSize={16}
              >
                Export Report
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/reports')}
                iconName="ArrowLeft"
                iconPosition="left"
                iconSize={16}
              >
                Back to Reports
              </Button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2">
                <Icon name="AlertCircle" size={20} className="text-red-600" />
                <span className="text-red-800">{error}</span>
              </div>
            </div>
          )}

          {/* Key Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                  <Icon name="Home" size={24} className="text-success" />
                </div>
                <span className="text-2xl font-bold text-success">
                  {occupancyData?.occupancyPercentage || 0}%
                </span>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Occupancy Rate</h3>
              <p className="text-muted-foreground text-sm">
                {occupancyData?.occupiedRooms || 0} of {occupancyData?.totalRooms || 0} rooms occupied
              </p>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Icon name="Users" size={24} className="text-primary" />
                </div>
                <span className="text-2xl font-bold text-primary">
                  {occupancyData?.bedOccupancyPercentage || 0}%
                </span>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Bed Occupancy</h3>
              <p className="text-muted-foreground text-sm">
                {occupancyData?.occupiedBeds || 0} of {occupancyData?.totalBeds || 0} beds occupied
              </p>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center">
                  <Icon name="AlertTriangle" size={24} className="text-warning" />
                </div>
                <span className="text-2xl font-bold text-warning">
                  {occupancyData?.availableRooms || 0}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Available Rooms</h3>
              <p className="text-muted-foreground text-sm">
                {occupancyData?.availabilityPercentage || 0}% of total rooms
              </p>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-error/10 rounded-lg flex items-center justify-center">
                  <Icon name="Wrench" size={24} className="text-error" />
                </div>
                <span className="text-2xl font-bold text-error">
                  {occupancyData?.maintenanceRooms || 0}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Under Maintenance</h3>
              <p className="text-muted-foreground text-sm">
                {occupancyData?.maintenancePercentage || 0}% of total rooms
              </p>
            </div>
          </div>

          {/* Floor-wise Occupancy */}
          <div className="bg-card border border-border rounded-lg mb-8">
            <div className="border-b border-border px-6 py-4">
              <h2 className="text-xl font-semibold text-foreground">Floor-wise Occupancy</h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {floorData.map((floor) => (
                  <div key={floor.floor} className="border border-border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-medium text-foreground">Floor {floor.floor}</h3>
                      <span className="text-lg font-bold text-primary">{floor.occupancyRate}%</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Total Rooms:</span>
                        <span className="text-foreground">{floor.totalRooms}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Occupied:</span>
                        <span className="text-success">{floor.occupiedRooms}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Available:</span>
                        <span className="text-primary">{floor.availableRooms}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Maintenance:</span>
                        <span className="text-error">{floor.maintenanceRooms}</span>
                      </div>
                    </div>
                    <div className="mt-3">
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary rounded-full h-2 transition-all duration-300"
                          style={{ width: `${floor.occupancyRate}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Room Details Table */}
          <div className="bg-card border border-border rounded-lg">
            <div className="border-b border-border px-6 py-4">
              <h2 className="text-xl font-semibold text-foreground">Room Details</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Room ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Floor</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Capacity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Occupied</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Occupancy Rate</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Last Updated</th>
                  </tr>
                </thead>
                <tbody className="bg-card divide-y divide-border">
                  {roomDetails.map((room) => (
                    <tr key={room.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">{room.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">{room.floor}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">{room.type}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">{room.capacity}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">{room.occupied}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {room.capacity > 0 ? Math.round((room.occupied / room.capacity) * 100) : 0}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(room.status)}`}>
                          {room.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {new Date(room.lastUpdated).toLocaleDateString()} {new Date(room.lastUpdated).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OccupancyReport;
