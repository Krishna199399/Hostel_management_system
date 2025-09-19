import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';
import { useAuth } from '../../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';

const Activities = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch activities data
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const token = localStorage.getItem('authToken');
        if (!token) {
          navigate('/admin-login');
          return;
        }
        
        // Fetch dashboard data to get recent activities
        const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/reports/dashboard`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          if (response.status === 401) {
            navigate('/admin-login');
            return;
          }
          throw new Error('Failed to fetch activities data');
        }
        
        const dashboardData = await response.json();
        
        // Process activities data (using recent students and rooms for now)
        const studentActivities = dashboardData.recentStudents?.map(student => ({
          id: `student_${student.id}`,
          type: 'student_added',
          title: `New student added: ${student.name}`,
          description: `Student ID: ${student.student_id}, Room: ${student.room_number || 'Not assigned'}`,
          timestamp: new Date(student.created_at || new Date()).toISOString(),
          user: 'Admin',
          icon: 'UserPlus',
          color: 'primary',
          category: 'student'
        })) || [];

        // Add some mock room activities for demonstration
        const roomActivities = [
          {
            id: 'room_1',
            type: 'room_assigned',
            title: 'Room assigned to student',
            description: 'Room A-1 assigned to student Karna',
            timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
            user: 'Admin',
            icon: 'Home',
            color: 'success',
            category: 'room'
          },
          {
            id: 'room_2',
            type: 'room_status_changed',
            title: 'Room status updated',
            description: 'Room A-1 marked as occupied',
            timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(), // 45 minutes ago
            user: 'System',
            icon: 'Settings',
            color: 'warning',
            category: 'system'
          }
        ];

        const allActivities = [...studentActivities, ...roomActivities]
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
          
        setActivities(allActivities);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching activities:', error);
        setError(error.message);
        setIsLoading(false);
      }
    };
    
    fetchActivities();
  }, [navigate]);

  // Filter activities based on selected filter and search term
  const filteredActivities = activities.filter(activity => {
    const matchesFilter = filter === 'all' || activity.category === filter;
    const matchesSearch = activity.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         activity.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Activities', path: '/activities' }
  ];

  const getActivityIcon = (activity) => {
    const iconMap = {
      student_added: 'UserPlus',
      room_assigned: 'Home',
      room_status_changed: 'Settings',
      system_update: 'RefreshCw',
      maintenance: 'Tool',
      default: 'Activity'
    };
    return iconMap[activity.type] || activity.icon || iconMap.default;
  };

  const getActivityColor = (activity) => {
    const colorMap = {
      student_added: 'primary',
      room_assigned: 'success',
      room_status_changed: 'warning',
      system_update: 'info',
      maintenance: 'error',
      default: 'primary'
    };
    return colorMap[activity.type] || activity.color || colorMap.default;
  };

  const ActivityCard = ({ activity }) => (
    <div className="bg-card border border-border rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start space-x-3">
        <div className={`w-10 h-10 bg-${getActivityColor(activity)}/10 rounded-full flex items-center justify-center flex-shrink-0`}>
          <Icon name={getActivityIcon(activity)} size={18} className={`text-${getActivityColor(activity)}`} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-foreground">{activity.title}</h3>
          <p className="text-xs text-muted-foreground mt-1">{activity.description}</p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-muted-foreground">
              by {activity.user} • {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
            </span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium bg-${getActivityColor(activity)}/10 text-${getActivityColor(activity)} capitalize`}>
              {activity.category || activity.type.replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Breadcrumb items={breadcrumbItems} />
          
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Activity Log</h1>
              <p className="text-muted-foreground">Recent system activities and changes</p>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                iconName="RefreshCw"
                iconPosition="left"
                iconSize={16}
                onClick={() => window.location.reload()}
                disabled={isLoading}
              >
                {isLoading ? 'Refreshing...' : 'Refresh'}
              </Button>
              <Button
                variant="outline"
                iconName="ArrowLeft"
                iconPosition="left"
                iconSize={16}
                onClick={() => navigate('/admin-dashboard')}
              >
                Back to Dashboard
              </Button>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="bg-card border border-border rounded-lg p-4 mb-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Icon name="Search" size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search activities..."
                    className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'student', label: 'Students' },
                  { key: 'room', label: 'Rooms' },
                  { key: 'system', label: 'System' }
                ].map((filterOption) => (
                  <button
                    key={filterOption.key}
                    onClick={() => setFilter(filterOption.key)}
                    className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                      filter === filterOption.key
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-background text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    {filterOption.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : error ? (
            <div className="bg-error/10 border border-error/30 text-error p-4 rounded-lg">
              <h3 className="font-medium">Error Loading Activities</h3>
              <p>{error}</p>
              <Button 
                variant="outline" 
                className="mt-2" 
                size="sm"
                onClick={() => window.location.reload()}
              >
                Try Again
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredActivities.length > 0 ? (
                <>
                  <div className="text-sm text-muted-foreground mb-4">
                    Showing {filteredActivities.length} of {activities.length} activities
                  </div>
                  {filteredActivities.map((activity) => (
                    <ActivityCard key={activity.id} activity={activity} />
                  ))}
                </>
              ) : (
                <div className="text-center py-12">
                  <Icon name="Activity" size={48} className="mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-medium text-foreground mb-2">No Activities Found</h3>
                  <p className="text-muted-foreground">
                    {searchTerm || filter !== 'all' 
                      ? 'No activities match your current filters.' 
                      : 'No recent activities to display.'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Activities;
