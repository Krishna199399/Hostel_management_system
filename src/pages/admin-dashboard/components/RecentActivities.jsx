import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';
import { formatDistanceToNow } from 'date-fns';

const RecentActivities = ({ activities }) => {
  const navigate = useNavigate();
  const [showAll, setShowAll] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Always show all activities when expanded, but limit initial display
  const displayedActivities = activities || [];
  const hasMoreActivities = activities && activities.length > 5;
  const initialDisplayCount = 5;
  
  const handleViewMore = () => {
    setShowAll(!showAll);
    setIsExpanded(!isExpanded);
  };
  
  const handleViewAllActivities = () => {
    // Navigate to the dedicated activities page for full features
    navigate('/activities');
  };
  
  return (
    <div className="bg-card border border-border rounded-lg p-6">
      {/* Custom styles for scrollbar */}
      <style jsx>{`
        .activities-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .activities-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .activities-scroll::-webkit-scrollbar-thumb {
          background-color: rgba(71, 85, 105, 0.2);
          border-radius: 3px;
        }
        .activities-scroll::-webkit-scrollbar-thumb:hover {
          background-color: rgba(71, 85, 105, 0.3);
        }
      `}</style>
      
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-foreground">Recent Activities</h2>
        <Button
          variant="ghost"
          size="sm"
          iconName="MoreHorizontal"
          iconSize={16}
          onClick={handleViewAllActivities}
          title="View all activities"
        />
      </div>
      <div className="relative">
        <div 
          className={`activities-scroll space-y-3 transition-all duration-500 ease-in-out ${
            showAll 
              ? 'max-h-96 overflow-y-auto pr-2' 
              : 'max-h-none overflow-hidden'
          }`}
        >
          {displayedActivities && displayedActivities.length > 0 ? (
            displayedActivities
              .slice(0, showAll ? displayedActivities.length : initialDisplayCount)
              .map((activity, index) => (
                <div 
                  key={activity.id || index} 
                  className={`flex items-center space-x-3 p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-all duration-200 ${
                    showAll && index >= initialDisplayCount ? 'animate-fadeIn' : ''
                  }`}
                  style={{
                    animationDelay: showAll && index >= initialDisplayCount ? `${(index - initialDisplayCount) * 100}ms` : '0ms'
                  }}
                >
                  <div className={`w-8 h-8 bg-${activity.color || 'primary'}/10 rounded-full flex items-center justify-center flex-shrink-0`}>
                    <Icon name={activity.icon || 'Activity'} size={14} className={`text-${activity.color || 'primary'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-foreground truncate">{activity.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {activity.description} • {activity.timestamp ? formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true }) : 'Recently'}
                    </div>
                  </div>
                </div>
              ))
          ) : (
            <div className="text-center py-4 text-muted-foreground">
              <Icon name="Activity" size={24} className="mx-auto mb-2 opacity-50" />
              <p>No recent activities</p>
            </div>
          )}
        </div>
        
        {/* Fade gradient at bottom when scrollable */}
        {showAll && displayedActivities.length > initialDisplayCount && (
          <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-card to-transparent pointer-events-none" />
        )}
      </div>
      {hasMoreActivities && (
        <div className="mt-4 text-center">
          <Button
            variant="ghost"
            size="sm"
            iconName={isExpanded ? "ChevronUp" : "ChevronDown"}
            iconPosition="right"
            iconSize={16}
            onClick={handleViewMore}
            className="hover:bg-muted/50 transition-colors"
          >
            {isExpanded ? 'Show Less' : `View More (${activities.length - 5} more)`}
          </Button>
        </div>
      )}
    </div>
  );
};

export default RecentActivities;