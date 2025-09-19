import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const IntegrationRoomsDashboard = ({ stats, onRefresh }) => {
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

  const IntegrationOverview = ({ integrationData }) => {
    const syncRate = integrationData?.total_integrations > 0 
      ? (integrationData?.synced_rooms / integrationData?.total_integrations) * 100 
      : 0;

    return (
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Integration Overview</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            iconName={isRefreshing ? "Loader" : "RefreshCw"}
            iconSize={14}
          >
            {isRefreshing ? 'Syncing...' : 'Sync Now'}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">{integrationData?.total_integrations || 0}</div>
            <div className="text-sm text-muted-foreground">Total Integrations</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-success">{integrationData?.synced_rooms || 0}</div>
            <div className="text-sm text-muted-foreground">Synced Rooms</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-warning">{integrationData?.pending_sync || 0}</div>
            <div className="text-sm text-muted-foreground">Pending Sync</div>
          </div>
        </div>

        {/* Sync Progress Bar */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Sync Progress</span>
            <span className="text-foreground font-medium">
              {Math.round(syncRate)}%
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-3">
            <div 
              className={`h-3 rounded-full transition-all duration-500 ${
                syncRate >= 90 ? 'bg-success' : 
                syncRate >= 70 ? 'bg-warning' : 'bg-primary'
              }`}
              style={{ width: `${Math.min(syncRate, 100)}%` }}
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

  const PlatformDistribution = ({ platformData }) => (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">Platform Distribution</h3>
      <div className="space-y-4">
        {platformData?.map((item) => {
          const percentage = stats?.overview?.total > 0 ? (item.count / stats.overview.total) * 100 : 0;
          return (
            <div key={item._id} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-foreground capitalize font-medium">
                  {item._id} ({item.count} rooms)
                </span>
                <span className="text-muted-foreground">{Math.round(percentage)}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const SyncStatus = ({ syncData }) => (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">Sync Status</h3>
      <div className="grid grid-cols-1 gap-4">
        {syncData?.map((item) => (
          <div key={item._id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center space-x-2">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                item.status === 'synced' ? 'bg-success/10' : 
                item.status === 'pending' ? 'bg-warning/10' : 'bg-error/10'
              }`}>
                <Icon 
                  name={
                    item.status === 'synced' ? "CheckCircle" : 
                    item.status === 'pending' ? "Clock" : "AlertCircle"
                  } 
                  size={14} 
                  className={
                    item.status === 'synced' ? 'text-success' : 
                    item.status === 'pending' ? 'text-warning' : 'text-error'
                  } 
                />
              </div>
              <span className="font-medium text-foreground capitalize">{item._id}</span>
            </div>
            <span className="text-sm font-semibold text-foreground">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );

  const QuickActions = () => (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">Integration Actions</h3>
      <div className="grid grid-cols-1 gap-3">
        <Button
          variant="outline"
          className="justify-start h-12"
          iconName="Link"
          iconPosition="left"
          iconSize={16}
        >
          <div className="text-left">
            <div className="font-medium">Connect Platform</div>
            <div className="text-xs text-muted-foreground">Add new integration</div>
          </div>
        </Button>
        <Button
          variant="outline"
          className="justify-start h-12"
          iconName="RefreshCw"
          iconPosition="left"
          iconSize={16}
        >
          <div className="text-left">
            <div className="font-medium">Full Sync</div>
            <div className="text-xs text-muted-foreground">Sync all room data</div>
          </div>
        </Button>
        <Button
          variant="outline"
          className="justify-start h-12"
          iconName="Settings"
          iconPosition="left"
          iconSize={16}
        >
          <div className="text-left">
            <div className="font-medium">Sync Settings</div>
            <div className="text-xs text-muted-foreground">Configure sync preferences</div>
          </div>
        </Button>
        <Button
          variant="outline"
          className="justify-start h-12"
          iconName="BarChart3"
          iconPosition="left"
          iconSize={16}
        >
          <div className="text-left">
            <div className="font-medium">Sync Report</div>
            <div className="text-xs text-muted-foreground">Export sync statistics</div>
          </div>
        </Button>
      </div>
    </div>
  );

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
      title: 'Active Integrations',
      value: stats.overview?.active || 0,
      subtitle: 'Connected platforms',
      icon: 'Link',
      color: 'primary',
      percentage: 100
    },
    {
      title: 'Synced Rooms',
      value: stats.overview?.synced || 0,
      subtitle: 'Up to date rooms',
      icon: 'CheckCircle',
      color: 'success',
      percentage: stats.overview?.total > 0 ? Math.round((stats.overview.synced / stats.overview.total) * 100) : 0,
      trend: 8 // Mock trend data
    },
    {
      title: 'Pending Sync',
      value: stats.overview?.pending || 0,
      subtitle: 'Awaiting sync',
      icon: 'Clock',
      color: 'warning',
      percentage: stats.overview?.total > 0 ? Math.round((stats.overview.pending / stats.overview.total) * 100) : 0,
      trend: -3 // Mock trend data
    },
    {
      title: 'Sync Errors',
      value: stats.overview?.errors || 0,
      subtitle: 'Failed syncs',
      icon: 'AlertCircle',
      color: 'error',
      percentage: stats.overview?.total > 0 ? Math.round((stats.overview.errors / stats.overview.total) * 100) : 0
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

      {/* Integration Overview */}
      {stats.integration && (
        <IntegrationOverview integrationData={stats.integration} />
      )}

      {/* Distribution Charts and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <PlatformDistribution platformData={stats.platform_distribution} />
        <SyncStatus syncData={stats.sync_status} />
        <QuickActions />
      </div>
    </div>
  );
};

export default IntegrationRoomsDashboard;
