import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';
import { useAuth } from '../../contexts/AuthContext';

const CompleteSettings = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('general');
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');

  // Settings data state
  const [settings, setSettings] = useState({
    general: {
      hostelName: 'HostelManager Pro',
      hostelAddress: '123 University Avenue, Education City',
      contactEmail: 'admin@hostelmanager.com',
      contactPhone: '+1-234-567-8900',
      timezone: 'UTC+00:00',
      dateFormat: 'DD/MM/YYYY',
      currency: 'USD',
      language: 'English'
    },
    security: {
      twoFactorAuth: false,
      passwordExpiry: 90,
      sessionTimeout: 30,
      loginAttempts: 3,
      autoLockout: true,
      ipWhitelist: '',
      backupKey: 'HM2025-BACKUP-KEY-XYZ789'
    },
    notifications: {
      emailNotifications: true,
      pushNotifications: false,
      smsNotifications: false,
      dailyReports: true,
      weeklyReports: true,
      alertsEnabled: true,
      maintenanceAlerts: true,
      occupancyAlerts: true
    },
    appearance: {
      theme: 'light',
      primaryColor: '#3B82F6',
      fontSize: 'medium',
      compactMode: false,
      animations: true,
      sidebarCollapsed: false
    },
    system: {
      autoBackup: true,
      backupFrequency: 'daily',
      systemMaintenance: false,
      debugMode: false,
      apiLogging: true,
      performanceMonitoring: true,
      errorReporting: true
    }
  });

  const settingsTabs = [
    { id: 'general', label: 'General', icon: 'Settings', color: 'blue' },
    { id: 'security', label: 'Security', icon: 'Shield', color: 'red' },
    { id: 'notifications', label: 'Notifications', icon: 'Bell', color: 'yellow' },
    { id: 'appearance', label: 'Appearance', icon: 'Palette', color: 'purple' },
    { id: 'system', label: 'System', icon: 'Monitor', color: 'green' }
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Settings', path: '/settings' }
  ];

  // Load settings from localStorage
  useEffect(() => {
    const loadSettings = () => {
      try {
        const savedSettings = localStorage.getItem('hostelManagerSettings');
        if (savedSettings) {
          setSettings(prev => ({ ...prev, ...JSON.parse(savedSettings) }));
        }
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    };
    loadSettings();
  }, []);

  // Save settings
  const handleSaveSettings = async () => {
    setIsSaving(true);
    setSaveStatus('');

    try {
      localStorage.setItem('hostelManagerSettings', JSON.stringify(settings));
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  // Update settings
  const updateSettings = (section, updates) => {
    setSettings(prev => ({
      ...prev,
      [section]: { ...prev[section], ...updates }
    }));
  };

  // Toggle component
  const Toggle = ({ checked, onChange, label, description }) => (
    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
      <div className="flex-1">
        <h4 className="font-medium text-foreground">{label}</h4>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <button
        onClick={onChange}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          checked ? 'bg-primary' : 'bg-muted-foreground/30'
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

  // Input field component
  const InputField = ({ label, type = "text", value, onChange, placeholder, description }) => (
    <div>
      <label className="block text-sm font-medium text-foreground mb-2">
        {label}
      </label>
      {type === 'textarea' ? (
        <textarea
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          rows={3}
          className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary bg-background text-foreground placeholder:text-muted-foreground"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary bg-background text-foreground placeholder:text-muted-foreground"
        />
      )}
      {description && (
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      )}
    </div>
  );

  // General Settings Tab
  const GeneralTab = () => (
    <div className="space-y-6">
      <div>
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
            <Icon name="Building" size={18} className="text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Hostel Information</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InputField
            label="Hostel Name"
            value={settings.general.hostelName}
            onChange={(e) => updateSettings('general', { hostelName: e.target.value })}
            placeholder="Enter hostel name"
          />
          <InputField
            label="Contact Phone"
            value={settings.general.contactPhone}
            onChange={(e) => updateSettings('general', { contactPhone: e.target.value })}
            placeholder="+1-234-567-8900"
          />
          <InputField
            label="Contact Email"
            type="email"
            value={settings.general.contactEmail}
            onChange={(e) => updateSettings('general', { contactEmail: e.target.value })}
            placeholder="admin@hostel.com"
          />
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Currency</label>
            <select
              value={settings.general.currency}
              onChange={(e) => updateSettings('general', { currency: e.target.value })}
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary bg-background text-foreground"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="INR">INR (₹)</option>
            </select>
          </div>
        </div>
        <div className="mt-4">
          <InputField
            label="Address"
            type="textarea"
            value={settings.general.hostelAddress}
            onChange={(e) => updateSettings('general', { hostelAddress: e.target.value })}
            placeholder="Enter full address"
          />
        </div>
      </div>
    </div>
  );

  // Security Settings Tab
  const SecurityTab = () => (
    <div className="space-y-6">
      <div>
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
            <Icon name="Lock" size={18} className="text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Authentication Settings</h3>
        </div>
        <div className="space-y-4">
          <Toggle
            checked={settings.security.twoFactorAuth}
            onChange={() => updateSettings('security', { twoFactorAuth: !settings.security.twoFactorAuth })}
            label="Two-Factor Authentication"
            description="Require additional verification code for login"
          />
          <Toggle
            checked={settings.security.autoLockout}
            onChange={() => updateSettings('security', { autoLockout: !settings.security.autoLockout })}
            label="Auto Account Lockout"
            description="Automatically lock accounts after failed login attempts"
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <InputField
            label="Password Expiry (Days)"
            type="number"
            value={settings.security.passwordExpiry}
            onChange={(e) => updateSettings('security', { passwordExpiry: parseInt(e.target.value) })}
            description="Users will be required to change password after this period"
          />
          <InputField
            label="Session Timeout (Minutes)"
            type="number"
            value={settings.security.sessionTimeout}
            onChange={(e) => updateSettings('security', { sessionTimeout: parseInt(e.target.value) })}
            description="Automatic logout after inactivity period"
          />
        </div>

        <div className="mt-6 p-4 bg-warning/10 border border-warning/20 rounded-lg">
          <div className="flex items-center space-x-2 mb-3">
            <Icon name="Key" size={16} className="text-warning" />
            <h4 className="font-medium text-foreground">Backup Recovery Key</h4>
          </div>
          <div className="flex items-center space-x-3">
            <input
              type="text"
              value={settings.security.backupKey}
              readOnly
              className="flex-1 px-3 py-2 bg-card border border-border rounded font-mono text-sm text-foreground"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(settings.security.backupKey);
                alert('Backup key copied to clipboard!');
              }}
              iconName="Copy"
              iconSize={14}
            >
              Copy
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  // Notifications Settings Tab
  const NotificationsTab = () => (
    <div className="space-y-6">
      <div>
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Icon name="Mail" size={18} className="text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Communication Channels</h3>
        </div>
        <div className="space-y-4">
          <Toggle
            checked={settings.notifications.emailNotifications}
            onChange={() => updateSettings('notifications', { emailNotifications: !settings.notifications.emailNotifications })}
            label="Email Notifications"
            description="Receive notifications via email for important updates"
          />
          <Toggle
            checked={settings.notifications.pushNotifications}
            onChange={() => updateSettings('notifications', { pushNotifications: !settings.notifications.pushNotifications })}
            label="Push Notifications"
            description="Browser notifications for real-time updates"
          />
          <Toggle
            checked={settings.notifications.smsNotifications}
            onChange={() => updateSettings('notifications', { smsNotifications: !settings.notifications.smsNotifications })}
            label="SMS Notifications"
            description="Text message alerts for critical notifications"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
            <Icon name="FileText" size={18} className="text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Automated Reports</h3>
        </div>
        <div className="space-y-4">
          <Toggle
            checked={settings.notifications.dailyReports}
            onChange={() => updateSettings('notifications', { dailyReports: !settings.notifications.dailyReports })}
            label="Daily Reports"
            description="Receive daily summary reports every morning"
          />
          <Toggle
            checked={settings.notifications.weeklyReports}
            onChange={() => updateSettings('notifications', { weeklyReports: !settings.notifications.weeklyReports })}
            label="Weekly Reports"
            description="Comprehensive weekly reports every Monday"
          />
        </div>
      </div>
    </div>
  );

  // Appearance Settings Tab
  const AppearanceTab = () => {
    const themes = [
      { id: 'light', name: 'Light', emoji: '☀️' },
      { id: 'dark', name: 'Dark', emoji: '🌙' },
      { id: 'auto', name: 'Auto', emoji: '💻' }
    ];

    const colors = [
      { name: 'Blue', value: '#3B82F6', class: 'bg-blue-500' },
      { name: 'Purple', value: '#8B5CF6', class: 'bg-purple-500' },
      { name: 'Green', value: '#10B981', class: 'bg-green-500' },
      { name: 'Orange', value: '#F59E0B', class: 'bg-orange-500' }
    ];

    return (
      <div className="space-y-6">
        <div>
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <Icon name="Palette" size={18} className="text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">Theme Selection</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {themes.map((theme) => (
              <button
                key={theme.id}
                onClick={() => updateSettings('appearance', { theme: theme.id })}
                className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  settings.appearance.theme === theme.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">{theme.emoji}</div>
                  <h4 className="font-medium text-gray-900">{theme.name}</h4>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Icon name="Paintbrush" size={18} className="text-indigo-600" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">Primary Color</h3>
          </div>
          <div className="flex space-x-3">
            {colors.map((color) => (
              <button
                key={color.value}
                onClick={() => updateSettings('appearance', { primaryColor: color.value })}
                className={`w-12 h-12 rounded-lg ${color.class} relative transition-transform hover:scale-110 ${
                  settings.appearance.primaryColor === color.value ? 'ring-4 ring-offset-2 ring-gray-300' : ''
                }`}
                title={color.name}
              >
                {settings.appearance.primaryColor === color.value && (
                  <span className="text-white absolute inset-0 flex items-center justify-center">✓</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
              <Icon name="Monitor" size={18} className="text-gray-600" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">Display Options</h3>
          </div>
          <div className="space-y-4">
            <Toggle
              checked={settings.appearance.compactMode}
              onChange={() => updateSettings('appearance', { compactMode: !settings.appearance.compactMode })}
              label="Compact Mode"
              description="Reduce spacing for more content visibility"
            />
            <Toggle
              checked={settings.appearance.animations}
              onChange={() => updateSettings('appearance', { animations: !settings.appearance.animations })}
              label="Animations"
              description="Enable smooth transitions and animations"
            />
          </div>
        </div>
      </div>
    );
  };

  // System Settings Tab
  const SystemTab = () => (
    <div className="space-y-6">
      <div>
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
            <Icon name="HardDrive" size={18} className="text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Backup & Maintenance</h3>
        </div>
        <div className="space-y-4">
          <Toggle
            checked={settings.system.autoBackup}
            onChange={() => updateSettings('system', { autoBackup: !settings.system.autoBackup })}
            label="Automatic Backups"
            description="Enable automatic database backups"
          />
          <Toggle
            checked={settings.system.systemMaintenance}
            onChange={() => updateSettings('system', { systemMaintenance: !settings.system.systemMaintenance })}
            label="Maintenance Mode"
            description="Enable maintenance mode to prevent user access"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Backup Frequency
            </label>
            <select
              value={settings.system.backupFrequency}
              onChange={(e) => updateSettings('system', { backupFrequency: e.target.value })}
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary bg-background text-foreground disabled:opacity-50"
              disabled={!settings.system.autoBackup}
            >
              <option value="hourly">Every Hour</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Icon name="Bug" size={18} className="text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Development & Debugging</h3>
        </div>
        <div className="space-y-4">
          <Toggle
            checked={settings.system.debugMode}
            onChange={() => updateSettings('system', { debugMode: !settings.system.debugMode })}
            label="Debug Mode"
            description="Enable detailed error logging and debug information"
          />
          <Toggle
            checked={settings.system.apiLogging}
            onChange={() => updateSettings('system', { apiLogging: !settings.system.apiLogging })}
            label="API Request Logging"
            description="Log all API requests and responses for debugging"
          />
          <Toggle
            checked={settings.system.performanceMonitoring}
            onChange={() => updateSettings('system', { performanceMonitoring: !settings.system.performanceMonitoring })}
            label="Performance Monitoring"
            description="Monitor system performance and resource usage"
          />
        </div>
      </div>
    </div>
  );

  // Render active tab content
  const renderActiveTab = () => {
    switch (activeTab) {
      case 'general':
        return <GeneralTab />;
      case 'security':
        return <SecurityTab />;
      case 'notifications':
        return <NotificationsTab />;
      case 'appearance':
        return <AppearanceTab />;
      case 'system':
        return <SystemTab />;
      default:
        return <div>Tab not found</div>;
    }
  };

  // Export settings
  const handleExportSettings = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `hostel-settings-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Import settings
  const handleImportSettings = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedSettings = JSON.parse(e.target.result);
          setSettings(prev => ({ ...prev, ...importedSettings }));
          setSaveStatus('imported');
          setTimeout(() => setSaveStatus(''), 3000);
        } catch (error) {
          console.error('Error importing settings:', error);
          alert('Invalid settings file format');
        }
      };
      reader.readAsText(file);
    }
  };

  // Reset settings
  const handleResetSettings = () => {
    if (window.confirm('Are you sure you want to reset all settings to default values? This action cannot be undone.')) {
      localStorage.removeItem('hostelManagerSettings');
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Breadcrumb items={breadcrumbItems} />
          
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Settings</h1>
              <p className="text-muted-foreground">Manage your hostel management system preferences</p>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                iconName="ArrowLeft"
                iconPosition="left"
                iconSize={16}
                onClick={() => navigate('/admin-dashboard')}
              >
                Back to Dashboard
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Settings Navigation */}
            <div className="lg:col-span-1">
              <div className="bg-card rounded-lg shadow-sm border border-border p-4">
                <h3 className="text-lg font-semibold text-foreground mb-4">Categories</h3>
                <nav className="space-y-2">
                  {settingsTabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                        activeTab === tab.id
                          ? 'bg-primary/10 text-primary border border-primary/20'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      }`}
                    >
                      <Icon name={tab.icon} size={16} className={activeTab === tab.id ? 'text-primary' : 'text-muted-foreground'} />
                      <span className="font-medium">{tab.label}</span>
                    </button>
                  ))}
                </nav>
              </div>
            </div>

            {/* Settings Content */}
            <div className="lg:col-span-3">
              <div className="bg-card rounded-lg shadow-sm border border-border p-6">
              {renderActiveTab()}

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 pt-6 mt-6 border-t border-border">
                  <Button
                    onClick={handleSaveSettings}
                    disabled={isSaving}
                    iconName="Save"
                    iconPosition="left"
                    iconSize={16}
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={handleExportSettings}
                    iconName="Download"
                    iconPosition="left"
                    iconSize={16}
                  >
                    Export Settings
                  </Button>
                  
                  <Button
                    variant="outline"
                    as="label"
                    iconName="Upload"
                    iconPosition="left"
                    iconSize={16}
                    className="cursor-pointer"
                  >
                    Import Settings
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportSettings}
                      className="hidden"
                    />
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={handleResetSettings}
                    iconName="RotateCcw"
                    iconPosition="left"
                    iconSize={16}
                    className="text-destructive border-destructive/30 hover:bg-destructive/10"
                  >
                    Reset to Defaults
                  </Button>
                </div>

                {/* Save Status */}
                {saveStatus && (
                  <div className={`mt-4 p-3 rounded-lg text-sm border ${
                    saveStatus === 'success' ? 'bg-success/10 text-success border-success/20' :
                    saveStatus === 'error' ? 'bg-destructive/10 text-destructive border-destructive/20' :
                    saveStatus === 'imported' ? 'bg-primary/10 text-primary border-primary/20' : ''
                  }`}>
                    {saveStatus === 'success' && (
                      <div className="flex items-center space-x-2">
                        <Icon name="CheckCircle" size={16} />
                        <span>Settings saved successfully!</span>
                      </div>
                    )}
                    {saveStatus === 'error' && (
                      <div className="flex items-center space-x-2">
                        <Icon name="AlertCircle" size={16} />
                        <span>Error saving settings. Please try again.</span>
                      </div>
                    )}
                    {saveStatus === 'imported' && (
                      <div className="flex items-center space-x-2">
                        <Icon name="Upload" size={16} />
                        <span>Settings imported successfully!</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CompleteSettings;
