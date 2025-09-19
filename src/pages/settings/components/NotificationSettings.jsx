import React from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';
// Fallback motion component
const motion = {
  div: ({ children, className, ...props }) => <div className={className} {...props}>{children}</div>
};

const NotificationSettings = ({ settings, onChange }) => {
  const handleToggle = (field) => {
    onChange({ [field]: !settings[field] });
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
      {/* Communication Channels */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Icon name="MessageSquare" size={18} className="text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Communication Channels</h3>
        </div>

        <div className="space-y-4">
          <Toggle
            checked={settings.emailNotifications}
            onChange={() => handleToggle('emailNotifications')}
            label="Email Notifications"
            description="Receive notifications via email for important updates"
            icon="Mail"
            color="blue"
          />

          <Toggle
            checked={settings.pushNotifications}
            onChange={() => handleToggle('pushNotifications')}
            label="Push Notifications"
            description="Browser notifications for real-time updates"
            icon="Bell"
            color="green"
          />

          <Toggle
            checked={settings.smsNotifications}
            onChange={() => handleToggle('smsNotifications')}
            label="SMS Notifications"
            description="Text message alerts for critical notifications"
            icon="Phone"
            color="orange"
          />
        </div>
      </div>

      {/* Report Notifications */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
            <Icon name="FileText" size={18} className="text-purple-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Automated Reports</h3>
        </div>

        <div className="space-y-4">
          <Toggle
            checked={settings.dailyReports}
            onChange={() => handleToggle('dailyReports')}
            label="Daily Reports"
            description="Receive daily summary reports every morning"
            icon="Calendar"
            color="purple"
          />

          <Toggle
            checked={settings.weeklyReports}
            onChange={() => handleToggle('weeklyReports')}
            label="Weekly Reports"
            description="Comprehensive weekly reports every Monday"
            icon="BarChart3"
            color="indigo"
          />
        </div>
      </div>

      {/* Alert Settings */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
            <Icon name="AlertTriangle" size={18} className="text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">System Alerts</h3>
        </div>

        <div className="space-y-4">
          <Toggle
            checked={settings.alertsEnabled}
            onChange={() => handleToggle('alertsEnabled')}
            label="General Alerts"
            description="Enable all system alerts and warnings"
            icon="AlertCircle"
            color="red"
          />

          <Toggle
            checked={settings.maintenanceAlerts}
            onChange={() => handleToggle('maintenanceAlerts')}
            label="Maintenance Alerts"
            description="Notifications for room maintenance and repairs"
            icon="Tool"
            color="yellow"
          />

          <Toggle
            checked={settings.occupancyAlerts}
            onChange={() => handleToggle('occupancyAlerts')}
            label="Occupancy Alerts"
            description="Alerts when room occupancy reaches certain thresholds"
            icon="Users"
            color="green"
          />
        </div>
      </div>

      {/* Notification Preview */}
      <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
            <Icon name="Eye" size={18} className="text-yellow-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Notification Preview</h3>
        </div>

        <div className="space-y-4">
          {/* Email Notification Preview */}
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center space-x-3 mb-2">
              <Icon name="Mail" size={16} className="text-blue-600" />
              <span className="font-medium text-foreground">Email Notification</span>
              <span className={`px-2 py-1 text-xs rounded-full ${
                settings.emailNotifications ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {settings.emailNotifications ? 'Enabled' : 'Disabled'}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              <strong>Subject:</strong> Daily Hostel Report - 45 students checked in<br />
              <strong>Time:</strong> Every day at 8:00 AM
            </div>
          </div>

          {/* Push Notification Preview */}
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center space-x-3 mb-2">
              <Icon name="Bell" size={16} className="text-green-600" />
              <span className="font-medium text-foreground">Push Notification</span>
              <span className={`px-2 py-1 text-xs rounded-full ${
                settings.pushNotifications ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {settings.pushNotifications ? 'Enabled' : 'Disabled'}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              <strong>Alert:</strong> Room 205 maintenance required<br />
              <strong>Time:</strong> Real-time when events occur
            </div>
          </div>

          {/* SMS Notification Preview */}
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center space-x-3 mb-2">
              <Icon name="Phone" size={16} className="text-orange-600" />
              <span className="font-medium text-foreground">SMS Notification</span>
              <span className={`px-2 py-1 text-xs rounded-full ${
                settings.smsNotifications ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {settings.smsNotifications ? 'Enabled' : 'Disabled'}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              <strong>Message:</strong> URGENT: System security alert detected<br />
              <strong>Time:</strong> Critical alerts only
            </div>
          </div>
        </div>
      </div>

      {/* Notification Schedule */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
            <Icon name="Clock" size={18} className="text-indigo-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Notification Schedule</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4">
            <h4 className="font-medium text-foreground mb-2">Daily Reports</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between">
                <span>Morning Summary:</span>
                <span className="font-medium">8:00 AM</span>
              </div>
              <div className="flex justify-between">
                <span>Evening Update:</span>
                <span className="font-medium">6:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className={`font-medium ${settings.dailyReports ? 'text-green-600' : 'text-gray-600'}`}>
                  {settings.dailyReports ? 'Active' : 'Disabled'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4">
            <h4 className="font-medium text-foreground mb-2">Weekly Reports</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between">
                <span>Full Report:</span>
                <span className="font-medium">Monday 9:00 AM</span>
              </div>
              <div className="flex justify-between">
                <span>Analytics:</span>
                <span className="font-medium">Friday 3:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className={`font-medium ${settings.weeklyReports ? 'text-green-600' : 'text-gray-600'}`}>
                  {settings.weeklyReports ? 'Active' : 'Disabled'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Test Notifications */}
      <div className="flex flex-wrap gap-3 pt-6 border-t border-border">
        <Button
          variant="outline"
          iconName="Mail"
          iconSize={16}
          onClick={() => alert('Test email sent!')}
          disabled={!settings.emailNotifications}
        >
          Test Email
        </Button>
        <Button
          variant="outline"
          iconName="Bell"
          iconSize={16}
          onClick={() => {
            if (settings.pushNotifications && 'Notification' in window) {
              new Notification('HostelManager Test', {
                body: 'This is a test push notification!',
                icon: '/favicon.ico'
              });
            } else {
              alert('Push notifications not available or disabled');
            }
          }}
          disabled={!settings.pushNotifications}
        >
          Test Push
        </Button>
        <Button
          variant="outline"
          iconName="Phone"
          iconSize={16}
          onClick={() => alert('Test SMS would be sent to registered number')}
          disabled={!settings.smsNotifications}
        >
          Test SMS
        </Button>
        <Button
          variant="outline"
          iconName="FileText"
          iconSize={16}
          onClick={() => alert('Generated sample daily report')}
        >
          Generate Sample Report
        </Button>
      </div>
    </motion.div>
  );
};

export default NotificationSettings;
