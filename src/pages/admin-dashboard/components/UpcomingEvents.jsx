import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const UpcomingEvents = ({ events = [] }) => {
  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-foreground">Upcoming Events</h2>
        <Button
          variant="ghost"
          size="sm"
          iconName="Calendar"
          iconSize={14}
        >
          Add Event
        </Button>
      </div>
      <div className="space-y-3">
        {events && events.length > 0 ? (
          events.map((event, index) => (
            <div key={event.id || index} className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                <Icon name={event.icon || 'Calendar'} size={14} className="text-primary" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-foreground">{event.title}</div>
                <div className="text-xs text-muted-foreground">{event.date}</div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-4 text-muted-foreground">
            No upcoming events
          </div>
        )}
      </div>
      {events && events.length > 0 && (
        <div className="mt-4 text-center">
          <Button
            variant="ghost"
            size="sm"
            iconName="ChevronRight"
            iconPosition="right"
            iconSize={16}
          >
            View All Events
          </Button>
        </div>
      )}
    </div>
  );
};

export default UpcomingEvents;