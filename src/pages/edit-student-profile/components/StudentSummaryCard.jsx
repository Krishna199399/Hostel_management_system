import React from 'react';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const StudentSummaryCard = ({ studentData, onQuickAction }) => {
  const quickActions = [
    { id: 'view-profile', label: 'View Full Profile', icon: 'Eye', variant: 'outline' },
    { id: 'print-profile', label: 'Print Profile', icon: 'Printer', variant: 'outline' },
    { id: 'send-notification', label: 'Send Notification', icon: 'Bell', variant: 'outline' },
    { id: 'generate-report', label: 'Generate Report', icon: 'FileText', variant: 'outline' }
  ];

  // This would typically come from the API along with student data
  const [recentActivities, setRecentActivities] = React.useState([]);
  const [isLoadingActivities, setIsLoadingActivities] = React.useState(false);
  const [activitiesError, setActivitiesError] = React.useState(null);
  
  // Fetch recent activities
  React.useEffect(() => {
    const fetchRecentActivities = async () => {
      if (!studentData || !studentData.rollNumber) return;
      
      setIsLoadingActivities(true);
      setActivitiesError(null);
      
      try {
        // TODO: Replace with actual API call to fetch recent activities
        // Example API call:
        // const response = await fetch(`/api/students/${studentData.rollNumber}/activities?limit=3`);
        // if (!response.ok) {
        //   throw new Error('Failed to fetch recent activities');
        // }
        // const data = await response.json();
        // setRecentActivities(data);
        
        // For now, simulate API call until API is implemented
        await new Promise(resolve => setTimeout(resolve, 1000));
        setRecentActivities([]);
      } catch (error) {
        console.error('Error fetching recent activities:', error);
        setActivitiesError('Failed to load recent activities');
      } finally {
        setIsLoadingActivities(false);
      }
    };
    
    fetchRecentActivities();
  }, [studentData]);

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (hours < 24) {
      return `${hours}h ago`;
    } else {
      return `${days}d ago`;
    }
  };

  // Fee status color function removed

  return (
    <div className="space-y-6">
      {/* Student Photo and Basic Info */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden bg-muted">
            {studentData.photo ? (
              <Image
                src={studentData.photo}
                alt={`${studentData.fullName} photo`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Icon name="User" size={32} className="text-muted-foreground" />
              </div>
            )}
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">{studentData.fullName}</h3>
          <p className="text-sm text-muted-foreground mb-2">ID: {studentData.rollNumber}</p>
          {/* Fee status indicator removed */}
        </div>
      </div>

      {/* Key Information */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h4 className="text-sm font-semibold text-foreground mb-4 flex items-center">
          <Icon name="Info" size={16} className="mr-2" />
          Key Information
        </h4>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">Department</span>
            <span className="text-xs font-medium text-foreground">{studentData.department || 'N/A'}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">Year/Semester</span>
            <span className="text-xs font-medium text-foreground">
              {studentData.year ? `${studentData.year}/${studentData.semester}` : 'N/A'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">Room</span>
            <span className="text-xs font-medium text-foreground">
              {studentData.hostelBlock && studentData.roomNumber 
                ? `${studentData.hostelBlock}-${studentData.roomNumber}${studentData.bedNumber ? `-${studentData.bedNumber}` : ''}`
                : 'Not Assigned'
              }
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">Check-in</span>
            <span className="text-xs font-medium text-foreground">
              {studentData.checkInDate 
                ? new Date(studentData.checkInDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                : 'N/A'
              }
            </span>
          </div>
          {/* Monthly Fee field removed */}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h4 className="text-sm font-semibold text-foreground mb-4 flex items-center">
          <Icon name="Clock" size={16} className="mr-2" />
          Recent Activity
        </h4>
        <div className="space-y-3">
          {isLoadingActivities ? (
            <div className="flex justify-center py-2">
              <div className="animate-spin w-5 h-5 border-2 border-primary border-t-transparent rounded-full" />
            </div>
          ) : activitiesError ? (
            <div className="text-xs text-destructive text-center py-2">{activitiesError}</div>
          ) : recentActivities.length === 0 ? (
            <div className="text-xs text-muted-foreground text-center py-2">No recent activities found</div>
          ) : (
            recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-center space-x-3">
                <div className={`w-6 h-6 rounded-full bg-muted/50 flex items-center justify-center ${activity.color || 'text-primary'}`}>
                  <Icon name={activity.icon || 'Activity'} size={12} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">{activity.action}</p>
                  <p className="text-xs text-muted-foreground">{formatTimestamp(activity.timestamp)}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h4 className="text-sm font-semibold text-foreground mb-4 flex items-center">
          <Icon name="Zap" size={16} className="mr-2" />
          Quick Actions
        </h4>
        <div className="space-y-2">
          {quickActions.map((action) => (
            <Button
              key={action.id}
              variant={action.variant}
              size="sm"
              fullWidth
              onClick={() => onQuickAction && onQuickAction(action.id)}
              iconName={action.icon}
              iconPosition="left"
              iconSize={14}
            >
              {action.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Contact Information */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h4 className="text-sm font-semibold text-foreground mb-4 flex items-center">
          <Icon name="Phone" size={16} className="mr-2" />
          Contact Info
        </h4>
        <div className="space-y-3">
          {studentData.mobileNumber && (
            <div className="flex items-center space-x-2">
              <Icon name="Phone" size={14} className="text-muted-foreground" />
              <span className="text-xs text-foreground">{studentData.mobileNumber}</span>
            </div>
          )}
          {studentData.email && (
            <div className="flex items-center space-x-2">
              <Icon name="Mail" size={14} className="text-muted-foreground" />
              <span className="text-xs text-foreground truncate">{studentData.email}</span>
            </div>
          )}
          {studentData.guardianName && (
            <div className="flex items-center space-x-2">
              <Icon name="Users" size={14} className="text-muted-foreground" />
              <span className="text-xs text-foreground">{studentData.guardianName}</span>
            </div>
          )}
          {studentData.guardianPhone && (
            <div className="flex items-center space-x-2">
              <Icon name="Phone" size={14} className="text-muted-foreground" />
              <span className="text-xs text-foreground">{studentData.guardianPhone}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentSummaryCard;