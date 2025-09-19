import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';
// Simple div component to replace motion.div
const MotionDiv = ({ children, className, ...props }) => (
  <div className={className} {...props}>{children}</div>
);

// Import setting components
import GeneralSettings from './components/GeneralSettings';
import SecuritySettings from './components/SecuritySettings';
import NotificationSettings from './components/NotificationSettings';
import SystemSettings from './components/SystemSettings';
import DatabaseSettings from './components/DatabaseSettings';
import AppearanceSettings from './components/AppearanceSettings';
import BackupSettings from './components/BackupSettings';

const Settings = () => {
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
      backupKey: 'Generated Backup Key'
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
    system: {
      autoBackup: true,
      backupFrequency: 'daily',
      systemMaintenance: false,
      debugMode: false,
      apiLogging: true,
      performanceMonitoring: true,
      errorReporting: true
    },
    database: {
      connectionStatus: 'Connected',
      lastBackup: '2025-08-17 06:00:00',
      recordsCount: 1250,
      storageUsed: '45.2 MB',
      autoCleanup: true,
      retentionPeriod: 365
    },
    appearance: {
      theme: 'light',
      primaryColor: '#3B82F6',
      fontSize: 'medium',
      compactMode: false,
      animations: true,
      sidebarCollapsed: false
    }
  });

  const settingsTabs = [
    { id: 'general', label: 'General', icon: 'Settings', color: 'blue' },
    { id: 'security', label: 'Security', icon: 'Shield', color: 'red' },
    { id: 'notifications', label: 'Notifications', icon: 'Bell', color: 'yellow' },
    { id: 'appearance', label: 'Appearance', icon: 'Palette', color: 'purple' },
    { id: 'system', label: 'System', icon: 'Server', color: 'green' },
    { id: 'database', label: 'Database', icon: 'Database', color: 'indigo' },
    { id: 'backup', label: 'Backup', icon: 'HardDrive', color: 'orange' }
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Settings', path: '/settings' }
  ];

  // Load settings from API or localStorage
  useEffect(() => {
    const loadSettings = async () => {
      try {
        // Try to load from localStorage first
        const savedSettings = localStorage.getItem('hostelManagerSettings');
        if (savedSettings) {
          setSettings(prev => ({ ...prev, ...JSON.parse(savedSettings) }));
        }
        
        // TODO: Load from API when available
        // const response = await fetch('/api/settings');
        // const apiSettings = await response.json();
        // setSettings(prev => ({ ...prev, ...apiSettings }));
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
      // Save to localStorage
      localStorage.setItem('hostelManagerSettings', JSON.stringify(settings));
      
      // TODO: Save to API when available
      // await fetch('/api/settings', {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(settings)
      // });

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

  // Reset settings to defaults
  const handleResetSettings = () => {
    if (window.confirm('Are you sure you want to reset all settings to default values? This action cannot be undone.')) {
      localStorage.removeItem('hostelManagerSettings');
      window.location.reload();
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

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'general':
        return <GeneralSettings settings={settings.general} onChange={(updates) => updateSettings('general', updates)} />;
      case 'security':
        return <SecuritySettings settings={settings.security} onChange={(updates) => updateSettings('security', updates)} />;
      case 'notifications':
        return <NotificationSettings settings={settings.notifications} onChange={(updates) => updateSettings('notifications', updates)} />;
      case 'appearance':
        return <AppearanceSettings settings={settings.appearance} onChange={(updates) => updateSettings('appearance', updates)} />;
      case 'system':
        return <SystemSettings settings={settings.system} onChange={(updates) => updateSettings('system', updates)} />;
      case 'database':
        return <DatabaseSettings settings={settings.database} onChange={(updates) => updateSettings('database', updates)} />;
      case 'backup':
        return <BackupSettings settings={settings} onBackup={handleSaveSettings} />;
      default:
        return <GeneralSettings settings={settings.general} onChange={(updates) => updateSettings('general', updates)} />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Breadcrumb items={breadcrumbItems} />
          
          {/* Header Section */}
          <MotionDiv className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Settings</h1>
              <p className="text-muted-foreground">Manage your hostel management system preferences and configurations</p>
            </div>
            
            <div className="flex items-center space-x-3 mt-4 lg:mt-0">
              {/* Import Settings */}
              <label className="relative">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportSettings}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <Button variant="outline" iconName="Upload" iconSize={16}>
                  Import
                </Button>
              </label>
              
              {/* Export Settings */}
              <Button
                variant="outline"
                iconName="Download"
                iconSize={16}
                onClick={handleExportSettings}
              >
                Export
              </Button>
              
              {/* Reset Settings */}
              <Button
                variant="outline"
                iconName="RotateCcw"
                iconSize={16}
                onClick={handleResetSettings}
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                Reset
              </Button>
              
              {/* Save Settings */}
              <Button
                variant="default"
                iconName={isSaving ? "Loader" : "Save"}
                iconSize={16}
                onClick={handleSaveSettings}
                disabled={isSaving}
                className={isSaving ? 'animate-pulse' : ''}
              >
                {isSaving ? 'Saving...' : 'Save All'}
              </Button>
            </div>
          </MotionDiv>

          {/* Save Status Notification */}
          {saveStatus && (
            <MotionDiv 
              className={`mb-6 p-4 rounded-lg border ${
                saveStatus === 'success' ? 'bg-green-50 border-green-200 text-green-800' :
                saveStatus === 'imported' ? 'bg-blue-50 border-blue-200 text-blue-800' :
                'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Icon 
                  name={saveStatus === 'success' || saveStatus === 'imported' ? 'CheckCircle' : 'AlertCircle'} 
                  size={16}
                />
                <span className="font-medium">
                  {saveStatus === 'success' && 'Settings saved successfully!'}
                  {saveStatus === 'imported' && 'Settings imported successfully!'}
                  {saveStatus === 'error' && 'Error saving settings. Please try again.'}
                </span>
              </div>
            </MotionDiv>
         )}

          {/* Settings Content */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar Navigation */}
            <MotionDiv className="lg:col-span-1">
              <div className="bg-card rounded-xl border border-border p-6 sticky top-24">
                <h3 className="text-lg font-semibold text-foreground mb-4">Settings Categories</h3>
                <nav className="space-y-2">
                  {settingsTabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                        activeTab === tab.id
                          ? 'bg-primary text-primary-foreground shadow-lg transform scale-105'
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                      }`}
                    >
                      <Icon name={tab.icon} size={18} />
                      <span className="font-medium">{tab.label}</span>
                      {activeTab === tab.id && (
                        <Icon name="ChevronRight" size={14} className="ml-auto" />
                      )}
                    </button>
                  ))}
                </nav>
                
                {/* Quick Stats */}
                <div className="mt-8 pt-6 border-t border-border">
                  <h4 className="text-sm font-medium text-foreground mb-3">System Info</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Version</span>
                      <span className="text-foreground font-medium">v2.1.0</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Last Updated</span>
                      <span className="text-foreground font-medium">Today</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Database</span>
                      <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-green-600 font-medium">Online</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </MotionDiv>

            {/* Main Content */}
            <MotionDiv 
              className="lg:col-span-3"
              key={activeTab}
            >
              <div className="bg-card rounded-xl border border-border overflow-hidden">
                {/* Tab Header */}
                <div className="bg-gradient-to-r from-primary/10 to-primary/5 px-8 py-6 border-b border-border">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Icon 
                        name={settingsTabs.find(tab => tab.id === activeTab)?.icon} 
                        size={24} 
                        className="text-primary" 
                      />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-foreground">
                        {settingsTabs.find(tab => tab.id === activeTab)?.label} Settings
                      </h2>
                      <p className="text-muted-foreground">
                        Configure your {settingsTabs.find(tab => tab.id === activeTab)?.label.toLowerCase()} preferences
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tab Content */}
                <div className="p-8">
                  {renderActiveTab()}
                </div>
              </div>
            </MotionDiv>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Settings;
