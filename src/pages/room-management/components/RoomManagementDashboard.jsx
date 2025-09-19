import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const RoomManagementDashboard = ({ stats, onRefresh }) => {
  const navigate = useNavigate();
  const { apiRequest } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await onRefresh();
    setIsRefreshing(false);
  };

  const StatCard = ({ title, value, subtitle, icon, color, percentage, trend }) => (
    <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl bg-${color}/10 flex items-center justify-center`}>
          <Icon name={icon} size={24} className={`text-${color}`} />
        </div>
        {percentage !== undefined && (
          <div className={`px-3 py-1 rounded-full bg-${color}/10 text-${color} text-sm font-medium`}>
            {percentage}%
          </div>
        )}
      </div>
      <div className="space-y-1">
        <h3 className="text-3xl font-bold text-foreground">{value}</h3>
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
        {trend && (
          <div className="flex items-center text-xs">
            <Icon 
              name={trend > 0 ? "TrendingUp" : trend < 0 ? "TrendingDown" : "Minus"} 
              size={12} 
              className={trend > 0 ? "text-success" : trend < 0 ? "text-error" : "text-muted-foreground"}
            />
            <span className={`ml-1 ${trend > 0 ? "text-success" : trend < 0 ? "text-error" : "text-muted-foreground"}`}>
              {Math.abs(trend)}% from last month
            </span>
          </div>
        )}
      </div>
    </div>
  );

  const CapacityOverview = ({ capacity }) => {
    // Ensure we have valid numbers and handle edge cases
    const totalCapacity = Math.max(0, capacity?.total_capacity || 0);
    const totalOccupied = Math.max(0, capacity?.total_occupied || 0);
    const availableSpaces = Math.max(0, totalCapacity - totalOccupied);
    
    // Calculate occupancy rate with safety checks
    const occupancyRate = totalCapacity > 0 
      ? Math.min(100, Math.max(0, (totalOccupied / totalCapacity) * 100))
      : 0;

    return (
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Capacity Overview</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            iconName={isRefreshing ? "Loader" : "RefreshCw"}
            iconSize={14}
          >
            {isRefreshing ? 'Updating...' : 'Refresh'}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">{totalCapacity}</div>
            <div className="text-sm text-muted-foreground">Total Beds</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-warning">{totalOccupied}</div>
            <div className="text-sm text-muted-foreground">Occupied Beds</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-success">{availableSpaces}</div>
            <div className="text-sm text-muted-foreground">Available Spaces</div>
          </div>
        </div>

        {/* Occupancy Progress Bar */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Overall Occupancy</span>
            <span className="text-foreground font-medium">
              {Math.round(occupancyRate)}%
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-3">
            <div 
              className={`h-3 rounded-full transition-all duration-500 ${
                occupancyRate >= 90 ? 'bg-error' : 
                occupancyRate >= 70 ? 'bg-warning' : 'bg-success'
              }`}
              style={{ width: `${Math.min(occupancyRate, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>0%</span>
            <span>100%</span>
          </div>
        </div>
      </div>
    );
  };

  // Removed unused component functions: RoomTypeDistribution, FloorDistribution, and QuickActions

  if (!stats) {
    return (
      <div className="space-y-6">
        {/* Loading skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-card border border-border rounded-lg p-6 animate-pulse">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-muted rounded-xl"></div>
                <div className="w-16 h-6 bg-muted rounded-full"></div>
              </div>
              <div className="space-y-2">
                <div className="h-8 bg-muted rounded w-16"></div>
                <div className="h-4 bg-muted rounded w-24"></div>
                <div className="h-3 bg-muted rounded w-32"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Rooms',
      value: stats.overview.total,
      subtitle: 'All rooms in hostel',
      icon: 'Home',
      color: 'primary',
      percentage: 100
    },
    {
      title: 'Available Rooms',
      value: stats.overview.available,
      subtitle: 'Rooms with space',
      icon: 'CheckCircle',
      color: 'success',
      percentage: stats.overview.total > 0 ? Math.round((stats.overview.available / stats.overview.total) * 100) : 0,
      trend: 5 // Mock trend data
    },
    {
      title: 'Fully Occupied',
      value: Math.max(0, (stats.overview.total || 0) - (stats.overview.available || 0) - (stats.overview.maintenance || 0)),
      subtitle: 'Rooms at full capacity',
      icon: 'Users',
      color: 'warning',
      percentage: stats.overview.total > 0 ? Math.round((Math.max(0, (stats.overview.total || 0) - (stats.overview.available || 0) - (stats.overview.maintenance || 0)) / stats.overview.total) * 100) : 0,
      trend: 3 // Mock trend data
    },
    {
      title: 'Maintenance',
      value: stats.overview.maintenance,
      subtitle: 'Under maintenance',
      icon: 'Tool',
      color: 'error',
      percentage: stats.overview.total > 0 ? Math.round((stats.overview.maintenance / stats.overview.total) * 100) : 0
    }
  ];

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      {/* Capacity Overview */}
      {stats.capacity && (
        <CapacityOverview capacity={stats.capacity} />
      )}

      {/* Distribution Charts and Quick Actions sections removed */}
    </div>
  );
};

export default RoomManagementDashboard;
