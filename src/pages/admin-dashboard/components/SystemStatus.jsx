import React, { useState, useEffect } from 'react';
import Button from '../../../components/ui/Button';

const SystemStatus = () => {
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // System status data - in a real app, this would be fetched from an API
  const [systemStatus, setSystemStatus] = useState({
    server: { status: 'Operational', color: 'success' },
    database: { status: 'Connected', color: 'success' },
    api: { status: 'Online', color: 'success' },
    resources: {
      cpu: { usage: 32, color: 'primary' },
      memory: { usage: 45, color: 'primary' },
      disk: { usage: 68, color: 'warning' }
    }
  });
  
  // Function to refresh system status
  const refreshSystemStatus = () => {
    setIsRefreshing(true);
    
    // Simulate API call with timeout
    setTimeout(() => {
      // In a real app, this would be an actual API call
      // For demo purposes, we'll just update the last updated time
      // and slightly change the resource usage values
      setSystemStatus(prev => ({
        ...prev,
        resources: {
          cpu: { 
            usage: Math.min(Math.max(prev.resources.cpu.usage + Math.floor(Math.random() * 10) - 5, 5), 95),
            color: prev.resources.cpu.usage > 80 ? 'error' : prev.resources.cpu.usage > 60 ? 'warning' : 'primary'
          },
          memory: { 
            usage: Math.min(Math.max(prev.resources.memory.usage + Math.floor(Math.random() * 10) - 5, 10), 90), 
            color: prev.resources.memory.usage > 80 ? 'error' : prev.resources.memory.usage > 60 ? 'warning' : 'primary'
          },
          disk: { 
            usage: Math.min(Math.max(prev.resources.disk.usage + Math.floor(Math.random() * 6) - 3, 20), 95),
            color: prev.resources.disk.usage > 80 ? 'error' : prev.resources.disk.usage > 60 ? 'warning' : 'primary'
          }
        }
      }));
      
      setLastUpdated(new Date());
      setIsRefreshing(false);
    }, 800);
  };
  
  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-foreground">System Status</h2>
        <Button
          variant="outline"
          size="sm"
          iconName="RefreshCw"
          iconSize={14}
          onClick={refreshSystemStatus}
          disabled={isRefreshing}
          className={isRefreshing ? 'animate-spin' : ''}
        >
          {isRefreshing ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Server Status */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Server Status</span>
              <span className={`px-2 py-1 text-xs font-medium bg-${systemStatus.server.color}/10 text-${systemStatus.server.color} rounded-full`}>
                {systemStatus.server.status}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Database Connection</span>
              <span className={`px-2 py-1 text-xs font-medium bg-${systemStatus.database.color}/10 text-${systemStatus.database.color} rounded-full`}>
                {systemStatus.database.status}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">API Services</span>
              <span className={`px-2 py-1 text-xs font-medium bg-${systemStatus.api.color}/10 text-${systemStatus.api.color} rounded-full`}>
                {systemStatus.api.status}
              </span>
            </div>
          </div>
          
          {/* System Resources */}
          <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted-foreground">CPU Usage</span>
              <span className="text-foreground">{systemStatus.resources.cpu.usage}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className={`bg-${systemStatus.resources.cpu.color} h-2 rounded-full transition-all duration-300`} 
                style={{ width: `${systemStatus.resources.cpu.usage}%` }} 
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted-foreground">Memory Usage</span>
              <span className="text-foreground">{systemStatus.resources.memory.usage}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className={`bg-${systemStatus.resources.memory.color} h-2 rounded-full transition-all duration-300`} 
                style={{ width: `${systemStatus.resources.memory.usage}%` }} 
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted-foreground">Disk Space</span>
              <span className="text-foreground">{systemStatus.resources.disk.usage}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className={`bg-${systemStatus.resources.disk.color} h-2 rounded-full transition-all duration-300`} 
                style={{ width: `${systemStatus.resources.disk.usage}%` }} 
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Last updated timestamp */}
      <div className="mt-4 text-xs text-muted-foreground text-right">
        Last updated: {lastUpdated.toLocaleTimeString()}
      </div>
    </div>
  );
};

export default SystemStatus;