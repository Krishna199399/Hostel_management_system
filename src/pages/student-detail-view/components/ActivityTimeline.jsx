import React from 'react';
import Icon from '../../../components/AppIcon';

const ActivityTimeline = ({ student }) => {
  const activities = [
    {
      id: 1,
      type: 'profile_update',
      title: 'Profile Updated',
      description: 'Contact information was updated',
      timestamp: '2025-01-28T10:30:00Z',
      user: 'Admin User',
      icon: 'Edit',
      color: 'text-primary'
    },
    // Fee payment activity removed
    {
      id: 2,
      type: 'room_assignment',
      title: 'Room Assignment',
      description: 'Assigned to Room A-101, Bed A',
      timestamp: '2024-12-15T09:15:00Z',
      user: 'Hostel Warden',
      icon: 'Home',
      color: 'text-accent'
    },
    {
      id: 3,
      type: 'check_in',
      title: 'Check-in',
      description: 'Student checked into hostel',
      timestamp: '2024-12-15T16:45:00Z',
      user: 'Reception',
      icon: 'LogIn',
      color: 'text-success'
    },
    {
      id: 4,
      type: 'registration',
      title: 'Registration',
      description: 'Student profile created',
      timestamp: '2024-12-10T11:00:00Z',
      user: 'Admin User',
      icon: 'UserPlus',
      color: 'text-primary'
    }
  ];

  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const past = new Date(timestamp);
    const diffInMs = now - past;
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) {
      const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
      if (diffInHours === 0) {
        const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
        return `${diffInMinutes} minutes ago`;
      }
      return `${diffInHours} hours ago`;
    } else if (diffInDays === 1) {
      return 'Yesterday';
    } else if (diffInDays < 7) {
      return `${diffInDays} days ago`;
    } else if (diffInDays < 30) {
      const weeks = Math.floor(diffInDays / 7);
      return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
    } else {
      const months = Math.floor(diffInDays / 30);
      return `${months} month${months > 1 ? 's' : ''} ago`;
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon name="Clock" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Recent Activity</h2>
      </div>
      
      <div className="space-y-4">
        {activities.map((activity, index) => (
          <div key={activity.id} className="relative">
            {/* Timeline Line */}
            {index < activities.length - 1 && (
              <div className="absolute left-4 top-8 w-0.5 h-12 bg-border" />
            )}
            
            <div className="flex items-start gap-3">
              {/* Activity Icon */}
              <div className={`w-8 h-8 rounded-full bg-muted flex items-center justify-center ${activity.color}`}>
                <Icon name={activity.icon} size={16} />
              </div>
              
              {/* Activity Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-foreground">{activity.title}</h3>
                  <div className="text-xs text-muted-foreground">
                    {getTimeAgo(activity.timestamp)}
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground mt-1">{activity.description}</p>
                
                <div className="flex items-center gap-2 mt-2">
                  <Icon name="User" size={12} className="text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">by {activity.user}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* View All Activity */}
      <div className="mt-4 pt-4 border-t border-border">
        <button className="w-full text-sm text-primary hover:text-primary/80 transition-smooth">
          View All Activity
        </button>
      </div>
    </div>
  );
};

export default ActivityTimeline;