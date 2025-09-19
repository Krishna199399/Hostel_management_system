import React from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';
// Fallback motion component
const motion = {
  div: ({ children, className, ...props }) => <div className={className} {...props}>{children}</div>
};

const DatabaseSettings = ({ settings, onChange }) => {
  const handleToggle = (field) => {
    onChange({ [field]: !settings[field] });
  };

  const handleInputChange = (field, value) => {
    onChange({ [field]: value });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      {/* Database Status */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
            <Icon name="Database" size={18} className="text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Database Status</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="font-medium text-foreground">Connection Status</span>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium text-green-600">{settings.connectionStatus}</span>
              </div>
            </div>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between">
                <span>Database Type:</span>
                <span className="font-medium">MongoDB</span>
              </div>
              <div className="flex justify-between">
                <span>Version:</span>
                <span className="font-medium">6.0.3</span>
              </div>
              <div className="flex justify-between">
                <span>Response Time:</span>
                <span className="font-medium">12ms</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="font-medium text-foreground">Storage Info</span>
              <Icon name="HardDrive" size={16} className="text-blue-600" />
            </div>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between">
                <span>Storage Used:</span>
                <span className="font-medium">{settings.storageUsed}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Records:</span>
                <span className="font-medium">{settings.recordsCount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Growth Rate:</span>
                <span className="font-medium text-green-600">+2.3% this month</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Backup Information */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Icon name="Save" size={18} className="text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Backup Management</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-3">
              <Icon name="Clock" size={16} className="text-purple-600" />
              <span className="font-medium text-foreground">Last Backup</span>
            </div>
            <div className="text-2xl font-bold text-foreground mb-1">{settings.lastBackup}</div>
            <div className="text-sm text-muted-foreground">Automatic backup completed successfully</div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-3">
              <Icon name="RefreshCw" size={16} className="text-indigo-600" />
              <span className="font-medium text-foreground">Next Backup</span>
            </div>
            <div className="text-2xl font-bold text-foreground mb-1">In 18 hours</div>
            <div className="text-sm text-muted-foreground">Daily backup scheduled at 2:00 AM</div>
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex-1">
            <h4 className="font-medium text-foreground">Auto Cleanup</h4>
            <p className="text-sm text-muted-foreground">Automatically remove old backup files</p>
          </div>
          <button
            onClick={() => handleToggle('autoCleanup')}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              settings.autoCleanup ? 'bg-primary' : 'bg-gray-200'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                settings.autoCleanup ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Retention Period (Days)
            </label>
            <input
              type="number"
              min="30"
              max="3650"
              value={settings.retentionPeriod}
              onChange={(e) => handleInputChange('retentionPeriod', parseInt(e.target.value))}
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
            <p className="text-xs text-muted-foreground mt-1">
              How long to keep backup files before deletion
            </p>
          </div>
        </div>
      </div>

      {/* Database Collections */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
            <Icon name="Layers" size={18} className="text-orange-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Collections Overview</h3>
        </div>

        <div className="bg-white border border-border rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-gray-50">
            <div className="grid grid-cols-4 gap-4 text-sm font-medium text-foreground">
              <span>Collection</span>
              <span>Documents</span>
              <span>Size</span>
              <span>Actions</span>
            </div>
          </div>
          <div className="divide-y divide-border">
            <div className="px-6 py-4">
              <div className="grid grid-cols-4 gap-4 items-center">
                <div className="flex items-center space-x-3">
                  <Icon name="Users" size={16} className="text-blue-600" />
                  <span className="font-medium">Students</span>
                </div>
                <span className="text-muted-foreground">1,247</span>
                <span className="text-muted-foreground">15.3 MB</span>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" iconName="RefreshCw" iconSize={12}>
                    Refresh
                  </Button>
                  <Button variant="outline" size="sm" iconName="Download" iconSize={12}>
                    Export
                  </Button>
                </div>
              </div>
            </div>

            <div className="px-6 py-4">
              <div className="grid grid-cols-4 gap-4 items-center">
                <div className="flex items-center space-x-3">
                  <Icon name="Home" size={16} className="text-green-600" />
                  <span className="font-medium">Rooms</span>
                </div>
                <span className="text-muted-foreground">150</span>
                <span className="text-muted-foreground">2.1 MB</span>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" iconName="RefreshCw" iconSize={12}>
                    Refresh
                  </Button>
                  <Button variant="outline" size="sm" iconName="Download" iconSize={12}>
                    Export
                  </Button>
                </div>
              </div>
            </div>

            <div className="px-6 py-4">
              <div className="grid grid-cols-4 gap-4 items-center">
                <div className="flex items-center space-x-3">
                  <Icon name="User" size={16} className="text-purple-600" />
                  <span className="font-medium">Admins</span>
                </div>
                <span className="text-muted-foreground">5</span>
                <span className="text-muted-foreground">0.3 MB</span>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" iconName="RefreshCw" iconSize={12}>
                    Refresh
                  </Button>
                  <Button variant="outline" size="sm" iconName="Download" iconSize={12}>
                    Export
                  </Button>
                </div>
              </div>
            </div>

            <div className="px-6 py-4">
              <div className="grid grid-cols-4 gap-4 items-center">
                <div className="flex items-center space-x-3">
                  <Icon name="Activity" size={16} className="text-orange-600" />
                  <span className="font-medium">Logs</span>
                </div>
                <span className="text-muted-foreground">8,932</span>
                <span className="text-muted-foreground">27.4 MB</span>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" iconName="RefreshCw" iconSize={12}>
                    Refresh
                  </Button>
                  <Button variant="outline" size="sm" iconName="Trash2" iconSize={12} className="text-red-600 border-red-200">
                    Clean
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
            <Icon name="BarChart3" size={18} className="text-indigo-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Performance Metrics</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-2">
              <Icon name="Zap" size={16} className="text-yellow-600" />
              <span className="font-medium text-foreground">Query Performance</span>
            </div>
            <div className="text-2xl font-bold text-green-600 mb-1">Excellent</div>
            <div className="text-sm text-muted-foreground">Avg: 8ms, Max: 45ms</div>
          </div>

          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-2">
              <Icon name="TrendingUp" size={16} className="text-green-600" />
              <span className="font-medium text-foreground">Throughput</span>
            </div>
            <div className="text-2xl font-bold text-blue-600 mb-1">245 ops/sec</div>
            <div className="text-sm text-muted-foreground">Peak: 892 ops/sec</div>
          </div>

          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-2">
              <Icon name="Shield" size={16} className="text-purple-600" />
              <span className="font-medium text-foreground">Health Score</span>
            </div>
            <div className="text-2xl font-bold text-green-600 mb-1">98.5%</div>
            <div className="text-sm text-muted-foreground">All systems operational</div>
          </div>
        </div>
      </div>

      {/* Database Actions */}
      <div className="flex flex-wrap gap-3 pt-6 border-t border-border">
        <Button
          variant="outline"
          iconName="Save"
          iconSize={16}
          onClick={() => {
            if (window.confirm('Create a backup now? This may take a few minutes.')) {
              alert('Backup initiated successfully!');
            }
          }}
        >
          Create Backup Now
        </Button>
        <Button
          variant="outline"
          iconName="Download"
          iconSize={16}
          onClick={() => alert('Database export initiated')}
        >
          Export Database
        </Button>
        <Button
          variant="outline"
          iconName="RefreshCw"
          iconSize={16}
          onClick={() => alert('Database statistics refreshed')}
        >
          Refresh Stats
        </Button>
        <Button
          variant="outline"
          iconName="Zap"
          iconSize={16}
          onClick={() => alert('Database optimization completed')}
        >
          Optimize Database
        </Button>
        <Button
          variant="outline"
          iconName="AlertTriangle"
          iconSize={16}
          onClick={() => {
            if (window.confirm('This will permanently delete old log entries. Continue?')) {
              alert('Database cleanup initiated');
            }
          }}
          className="text-orange-600 border-orange-200 hover:bg-orange-50"
        >
          Cleanup Old Data
        </Button>
      </div>
    </motion.div>
  );
};

export default DatabaseSettings;
