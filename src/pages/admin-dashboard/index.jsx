import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import SearchBar from '../../components/ui/SearchBar';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';
import { useAuth } from '../../contexts/AuthContext';

// Import dashboard components
import StatisticsCard from './components/StatisticsCard';
import QuickActions from './components/QuickActions';
import RecentActivities from './components/RecentActivities';
import SystemStatus from './components/SystemStatus';
import UpcomingEvents from './components/UpcomingEvents';
import RoomManagementCard from './components/RoomManagementCard';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Dashboard data states
  const [statisticsData, setStatisticsData] = useState([]);
  const [quickActions, setQuickActions] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  
  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const token = localStorage.getItem('authToken');
        if (!token) {
          navigate('/admin-login');
          return;
        }
        
        // Fetch dashboard statistics
        const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/reports/dashboard`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          if (response.status === 401) {
            // Unauthorized, redirect to login
            navigate('/admin-login');
            return;
          }
          throw new Error('Failed to fetch dashboard data');
        }
        
        const dashboardData = await response.json();
        
        // Process statistics data
        setStatisticsData([
          {
            title: 'Total Students',
            value: dashboardData.students.total,
            subtitle: 'All registered students',
            icon: 'Users',
            color: 'primary',
            trend: 'up',
            trendValue: '+5%'
          },
          {
            title: 'Available Rooms',
            value: dashboardData.rooms.available,
            subtitle: `Out of ${dashboardData.rooms.total} rooms`,
            icon: 'Home',
            color: 'success',
            trend: dashboardData.rooms.available > dashboardData.rooms.total / 2 ? 'up' : 'down',
            trendValue: `${Math.round((dashboardData.rooms.available / dashboardData.rooms.total) * 100)}%`
          },
          {
            title: 'Fully Occupied',
            value: (dashboardData.rooms.total - dashboardData.rooms.available - dashboardData.rooms.maintenance) || 0,
            subtitle: 'Rooms at full capacity',
            icon: 'Users',
            color: 'warning',
            trend: 'up',
            trendValue: '+3%'
          },
          {
            title: 'Maintenance',
            value: dashboardData.rooms.maintenance,
            subtitle: 'Rooms under maintenance',
            icon: 'Tool',
            color: 'error',
            trend: 'down',
            trendValue: '-1%'
          }
        ]);
        
        
        // Process recent activities (using recent students for now)
        const activities = dashboardData.recentStudents.map(student => ({
          id: student.id,
          type: 'student_added',
          title: `New student added: ${student.name}`,
          description: `Student ID: ${student.student_id}, Room: ${student.room_number || 'Not assigned'}`,
          timestamp: new Date(student.created_at || new Date()).toISOString(),
          user: 'Admin',
          icon: 'UserPlus',
          color: 'primary'
        }));
        setRecentActivities(activities);
        
        // Set quick actions
        setQuickActions([
          { title: 'Check Availability', icon: 'Search', path: '/check-availability', color: 'green' },
          { title: 'Add Student', icon: 'UserPlus', path: '/add-new-student', color: 'primary' },
          { title: 'Manage Rooms', icon: 'Home', path: '/room-management', color: 'warning' },
          { title: 'Generate Report', icon: 'FileText', path: '/reports', color: 'success' },
        ]);
        
        // Set upcoming events
        setUpcomingEvents([]);
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setError(error.message);
        setIsLoading(false);
      }
    };
    
    fetchDashboardData();
  }, [navigate]);
  
  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' }
  ];
  
  // Handle refresh data
  const handleRefreshData = () => {
    // Re-fetch dashboard data
    setIsLoading(true);
    // This will trigger the useEffect hook again
    setTimeout(() => {
      window.location.reload();
    }, 100);
  };
  
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Breadcrumb items={breadcrumbItems} />
          
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
              <p className="text-muted-foreground">Welcome back, {currentUser?.name || 'Admin'}</p>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                iconName="RefreshCw"
                iconPosition="left"
                iconSize={16}
                onClick={handleRefreshData}
                disabled={isLoading}
              >
                {isLoading ? 'Refreshing...' : 'Refresh Data'}
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : error ? (
            <div className="bg-error/10 border border-error/30 text-error p-4 rounded-lg mb-6">
              <h3 className="font-medium">Error Loading Dashboard</h3>
              <p>{error}</p>
              <Button 
                variant="outline" 
                className="mt-2" 
                size="sm"
                onClick={handleRefreshData}
              >
                Try Again
              </Button>
            </div>
          ) : (
            <>
              {/* Statistics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statisticsData.map((stat, index) => (
                  <StatisticsCard key={index} {...stat} />
                ))}
              </div>

              {/* Main Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Quick Actions */}
                  <QuickActions actions={quickActions} />

                  {/* Recent Activities */}
                  <RecentActivities activities={recentActivities} />

                  {/* System Status */}
                  <SystemStatus />
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                  {/* Room Management Card */}
                  <RoomManagementCard />


                  {/* Upcoming Events */}
                  <UpcomingEvents events={upcomingEvents} />
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;