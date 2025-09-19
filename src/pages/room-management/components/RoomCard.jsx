import React from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const RoomCard = ({ room, onEdit, onDelete, onView }) => {
  const getStatusBadge = (status) => {
    const statusStyles = {
      available: 'bg-success/10 text-success border-success/30',
      maintenance: 'bg-error/10 text-error border-error/30',
    };

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusStyles[status] || 'bg-muted text-muted-foreground border-border'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getOccupancyInfo = (current, capacity) => {
    const percentage = (current / capacity) * 100;
    let colorClass = 'text-success';
    let bgClass = 'bg-success';
    
    if (percentage >= 100) {
      colorClass = 'text-error';
      bgClass = 'bg-error';
    } else if (percentage >= 80) {
      colorClass = 'text-warning';
      bgClass = 'bg-warning';
    }

    return { percentage, colorClass, bgClass };
  };

  const getRoomTypeIcon = (type) => {
    const icons = {
      single: 'User',
      double: 'Users',
      triple: 'Users',
      quad: 'Users'
    };
    return icons[type] || 'Home';
  };

  const getRoomTypeColor = (type) => {
    const colors = {
      single: 'bg-blue-500',
      double: 'bg-green-500',
      triple: 'bg-orange-500',
      quad: 'bg-purple-500'
    };
    return colors[type] || 'bg-gray-500';
  };

  const { percentage, colorClass, bgClass } = getOccupancyInfo(room.current_occupancy, room.capacity);

  return (
    <div className="bg-card border border-border rounded-lg p-6 hover:shadow-lg transition-all duration-300 group">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-12 h-12 rounded-lg ${getRoomTypeColor(room.room_type)} flex items-center justify-center`}>
            <Icon name={getRoomTypeIcon(room.room_type)} size={20} className="text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">Room {room.room_number}</h3>
            <p className="text-sm text-muted-foreground">Floor {room.floor} • {room.room_type.charAt(0).toUpperCase() + room.room_type.slice(1)}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {getStatusBadge(room.status)}
        </div>
      </div>

      {/* Description */}
      {room.description && (
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {room.description}
        </p>
      )}

      {/* Occupancy Section */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-foreground">Occupancy</span>
          <span className={`text-sm font-semibold ${colorClass}`}>
            {room.current_occupancy}/{room.capacity} beds
          </span>
        </div>
        <div className="w-full bg-muted rounded-full h-2 mb-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${bgClass}`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{Math.round(percentage)}% occupied</span>
          <span>{room.capacity - room.current_occupancy} available</span>
        </div>
      </div>

      {/* Amenities */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-foreground mb-2">Amenities</h4>
        {room.amenities && room.amenities.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {room.amenities.slice(0, 4).map((amenity, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 text-xs bg-muted/50 text-muted-foreground rounded-md"
              >
                <Icon name="Check" size={12} className="mr-1" />
                {amenity}
              </span>
            ))}
            {room.amenities.length > 4 && (
              <span className="inline-flex items-center px-2 py-1 text-xs bg-primary/10 text-primary rounded-md">
                +{room.amenities.length - 4} more
              </span>
            )}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">No amenities listed</p>
        )}
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onView(room)}
            iconName="Eye"
            iconSize={14}
            className="opacity-0 group-hover:opacity-100 transition-opacity"
          >
            View
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(room)}
            iconName="Edit"
            iconSize={14}
            className="opacity-0 group-hover:opacity-100 transition-opacity"
          >
            Edit
          </Button>
        </div>
        
        <div className="flex items-center space-x-2">
          {room.current_occupancy === 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(room)}
              iconName="Trash2"
              iconSize={14}
              className="text-error hover:text-error opacity-0 group-hover:opacity-100 transition-opacity"
            >
              Delete
            </Button>
          )}
          <div className="text-xs text-muted-foreground">
            {room.created_at ? new Date(room.created_at).toLocaleDateString() : 'N/A'}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="mt-4 pt-4 border-t border-border">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-bold text-foreground">{room.capacity}</div>
            <div className="text-xs text-muted-foreground">Capacity</div>
          </div>
          <div>
            <div className={`text-lg font-bold ${percentage >= 100 ? 'text-error' : 'text-success'}`}>
              {room.capacity - room.current_occupancy}
            </div>
            <div className="text-xs text-muted-foreground">Available</div>
          </div>
          <div>
            <div className="text-lg font-bold text-primary">{room.floor}</div>
            <div className="text-xs text-muted-foreground">Floor</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomCard;
