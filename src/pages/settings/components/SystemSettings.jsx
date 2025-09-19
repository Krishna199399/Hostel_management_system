import React from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';
// Fallback motion component
const motion = {
  div: ({ children, className, ...props }) => <div className={className} {...props}>{children}</div>
};

const SystemSettings = ({ settings, onChange }) => {
  const handleToggle = (field) => {
    onChange({ [field]: !settings[field] });
  };

  const handleInputChange = (field, value) => {
    onChange({ [field]: value });
  };

  const Toggle = ({ checked, onChange, label, description, icon, color = "primary" }) => (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
      <div className="flex items-center space-x-3 flex-1">
        <div className={`w-8 h-8 bg-${color}-100 rounded-lg flex items-center justify-center`}>
          <Icon name={icon} size={16} className={`text-${color}-600`} />
        </div>
        <div>
          <h4 className="font-medium text-foreground">{label}</h4>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <button
        onClick={onChange}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          checked ? 'bg-primary' : 'bg-gray-200'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      {/* Backup & Maintenance */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
            <Icon name="HardDrive" size={18} className="text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Backup & Maintenance</h3>
        </div>

        <div className="space-y-4">
          <Toggle
            checked={settings.autoBackup}
            onChange={() => handleToggle('autoBackup')}
            label="Automatic Backups"
            description="Enable automatic database backups"
            icon="Save"
            color="green"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Backup Frequency
              </label>
              <select
                value={settings.backupFrequency}
                onChange={(e) => handleInputChange('backupFrequency', e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                disabled={!settings.autoBackup}
              >
                <option value="hourly">Every Hour</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </div>

          <Toggle
            checked={settings.systemMaintenance}
            onChange={() => handleToggle('systemMaintenance')}
            label="Maintenance Mode"
            description="Enable maintenance mode to prevent user access"
            icon="Tool"
            color="orange"
          />
        </div>
      </div>

      {/* Development & Debugging */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Icon name="Code" size={18} className="text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Development & Debugging</h3>
        </div>

        <div className="space-y-4">
          <Toggle
            checked={settings.debugMode}
            onChange={() => handleToggle('debugMode')}
            label="Debug Mode"
            description="Enable detailed error logging and debug information"
            icon="Bug"
            color="red"
          />

          <Toggle
            checked={settings.apiLogging}
            onChange={() => handleToggle('apiLogging')}
            label="API Request Logging"
            description="Log all API requests and responses for debugging"
            icon="FileText"
            color="blue"
          />

          <Toggle
            checked={settings.performanceMonitoring}
            onChange={() => handleToggle('performanceMonitoring')}
            label="Performance Monitoring"
            description="Monitor system performance and resource usage"
            icon="Activity"
            color="green"
          />

          <Toggle
            checked={settings.errorReporting}
            onChange={() => handleToggle('errorReporting')}
            label="Error Reporting"
            description="Automatically report errors and crashes"
            icon="AlertTriangle"
            color="yellow"
          />
        </div>
      </div>

      {/* System Status */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Icon name="Monitor" size={18} className="text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">System Status</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="font-medium text-foreground">Server Status</span>
            </div>
            <div className="text-2xl font-bold text-green-600 mb-1">Online</div>
            <div className="text-sm text-muted-foreground">Uptime: 15 days, 8 hours</div>
          </div>

          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span className="font-medium text-foreground">Memory Usage</span>
            </div>
            <div className="text-2xl font-bold text-blue-600 mb-1">67%</div>
            <div className="text-sm text-muted-foreground">2.1 GB / 3.2 GB</div>
          </div>

          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <span className="font-medium text-foreground">CPU Usage</span>
            </div>
            <div className="text-2xl font-bold text-orange-600 mb-1">34%</div>
            <div className="text-sm text-muted-foreground">4 cores active</div>
          </div>

          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              <span className="font-medium text-foreground">Database</span>
            </div>
            <div className="text-2xl font-bold text-purple-600 mb-1">Connected</div>
            <div className="text-sm text-muted-foreground">Response: 15ms</div>
          </div>

          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-3 h-3 bg-indigo-500 rounded-full"></div>
              <span className="font-medium text-foreground">Active Sessions</span>
            </div>
            <div className="text-2xl font-bold text-indigo-600 mb-1">12</div>
            <div className="text-sm text-muted-foreground">Peak today: 28</div>
          </div>

          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-3 h-3 bg-teal-500 rounded-full"></div>
              <span className="font-medium text-foreground">Cache Status</span>
            </div>
            <div className="text-2xl font-bold text-teal-600 mb-1">Healthy</div>
            <div className="text-sm text-muted-foreground">Hit rate: 94%</div>
          </div>
        </div>
      </div>

      {/* Log Files */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 rounded-xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
            <Icon name="FileText" size={18} className="text-gray-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Recent Log Files</h3>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between bg-white rounded-lg p-3">
            <div className="flex items-center space-x-3">
              <Icon name="Info" size={16} className="text-blue-600" />
              <div>
                <div className="font-medium text-foreground">System.log</div>
                <div className="text-sm text-muted-foreground">Last updated: 2 minutes ago</div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-blue-600 bg-blue-100 px-2 py-1 rounded">INFO</span>
              <Button variant="outline" size="sm" iconName="Download" iconSize={14}>
                Download
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between bg-white rounded-lg p-3">
            <div className="flex items-center space-x-3">
              <Icon name="AlertTriangle" size={16} className="text-orange-600" />
              <div>
                <div className="font-medium text-foreground">Error.log</div>
                <div className="text-sm text-muted-foreground">Last updated: 1 hour ago</div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-orange-600 bg-orange-100 px-2 py-1 rounded">WARNING</span>
              <Button variant="outline" size="sm" iconName="Download" iconSize={14}>
                Download
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between bg-white rounded-lg p-3">
            <div className="flex items-center space-x-3">
              <Icon name="Database" size={16} className="text-green-600" />
              <div>
                <div className="font-medium text-foreground">Database.log</div>
                <div className="text-sm text-muted-foreground">Last updated: 5 minutes ago</div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-green-600 bg-green-100 px-2 py-1 rounded">SUCCESS</span>
              <Button variant="outline" size="sm" iconName="Download" iconSize={14}>
                Download
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* System Actions */}
      <div className="flex flex-wrap gap-3 pt-6 border-t border-border">
        <Button
          variant="outline"
          iconName="RefreshCw"
          iconSize={16}
          onClick={() => alert('System cache cleared successfully!')}
        >
          Clear Cache
        </Button>
        <Button
          variant="outline"
          iconName="Activity"
          iconSize={16}
          onClick={() => alert('Performance report generated')}
        >
          Performance Report
        </Button>
        <Button
          variant="outline"
          iconName="Download"
          iconSize={16}
          onClick={() => alert('System logs downloaded')}
        >
          Download All Logs
        </Button>
        <Button
          variant="outline"
          iconName="AlertTriangle"
          iconSize={16}
          onClick={() => {
            if (window.confirm('Are you sure you want to restart the system? This will temporarily interrupt service.')) {
              alert('System restart initiated');
            }
          }}
          className="text-red-600 border-red-200 hover:bg-red-50"
        >
          Restart System
        </Button>
      </div>
    </motion.div>
  );
};

export default SystemSettings;
