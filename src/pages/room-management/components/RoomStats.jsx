import React from 'react';
import Icon from '../../../components/AppIcon';

const RoomStats = ({ stats }) => {
  const statCards = [
    {
      title: 'Total Rooms',
      value: stats.overview.total,
      subtitle: 'All rooms in hostel',
      icon: 'Home',
      color: 'primary'
    },
    {
      title: 'Available Rooms',
      value: stats.overview.available,
      subtitle: 'Rooms with space',
      icon: 'CheckCircle',
      color: 'success'
    },
    {
      title: 'Fully Occupied',
      value: Math.max(0, (stats.overview.total || 0) - (stats.overview.available || 0) - (stats.overview.maintenance || 0)),
      subtitle: 'Rooms at full capacity',
      icon: 'Users',
      color: 'warning'
    },
    {
      title: 'Maintenance',
      value: stats.overview.maintenance,
      subtitle: 'Under maintenance',
      icon: 'Tool',
      color: 'error'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statCards.map((stat, index) => (
        <div key={index} className="bg-card border border-border rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className={`w-12 h-12 rounded-full bg-${stat.color}/10 flex items-center justify-center`}>
              <Icon name={stat.icon} size={24} className={`text-${stat.color}`} />
            </div>
            <div className={`px-2 py-1 rounded-full bg-${stat.color}/10 text-${stat.color} text-xs font-medium`}>
              {index === 0 && '100%'}
              {index === 1 && stats.overview.total > 0 && `${Math.round((stat.value / stats.overview.total) * 100)}%`}
              {index === 2 && stats.overview.total > 0 && `${Math.round((stat.value / stats.overview.total) * 100)}%`}
              {index === 3 && stats.overview.total > 0 && `${Math.round((stat.value / stats.overview.total) * 100)}%`}
            </div>
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-bold text-foreground">{stat.value}</h3>
            <p className="text-sm font-medium text-foreground">{stat.title}</p>
            <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
          </div>
        </div>
      ))}
      
      {/* Capacity Overview */}
      {stats.capacity && (
        <div className="md:col-span-2 lg:col-span-4">
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Capacity Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">{stats.capacity.total_capacity}</div>
                <div className="text-sm text-muted-foreground">Total Beds</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-info">{stats.capacity.total_capacity - (stats.capacity.available_spaces || 0)}</div>
                <div className="text-sm text-muted-foreground">Assigned Beds</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-success">{stats.capacity.available_spaces}</div>
                <div className="text-sm text-muted-foreground">Available Spaces</div>
              </div>
            </div>
            
            {/* Occupancy Progress Bar */}
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Overall Occupancy</span>
                <span className="text-foreground font-medium">
                  {stats.capacity.total_capacity > 0 
                    ? Math.round(((stats.capacity.total_capacity - (stats.capacity.available_spaces || 0)) / stats.capacity.total_capacity) * 100)
                    : 0
                  }%
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-3">
                <div 
                  className="bg-primary h-3 rounded-full transition-all duration-500"
                  style={{ 
                    width: stats.capacity.total_capacity > 0 
                      ? `${Math.min(((stats.capacity.total_capacity - (stats.capacity.available_spaces || 0)) / stats.capacity.total_capacity) * 100, 100)}%`
                      : '0%'
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomStats;
