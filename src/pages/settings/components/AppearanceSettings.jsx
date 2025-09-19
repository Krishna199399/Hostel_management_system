import React from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';
// Fallback motion component
const motion = {
  div: ({ children, className, ...props }) => <div className={className} {...props}>{children}</div>
};

const AppearanceSettings = ({ settings, onChange }) => {
  const handleInputChange = (field, value) => {
    onChange({ [field]: value });
  };

  const handleToggle = (field) => {
    onChange({ [field]: !settings[field] });
  };

  const themes = [
    { id: 'light', name: 'Light', icon: 'Sun' },
    { id: 'dark', name: 'Dark', icon: 'Moon' },
    { id: 'auto', name: 'Auto', icon: 'Monitor' }
  ];

  const colors = [
    { name: 'Blue', value: '#3B82F6', class: 'bg-blue-500' },
    { name: 'Purple', value: '#8B5CF6', class: 'bg-purple-500' },
    { name: 'Green', value: '#10B981', class: 'bg-green-500' },
    { name: 'Orange', value: '#F59E0B', class: 'bg-orange-500' },
    { name: 'Red', value: '#EF4444', class: 'bg-red-500' },
    { name: 'Pink', value: '#EC4899', class: 'bg-pink-500' },
    { name: 'Indigo', value: '#6366F1', class: 'bg-indigo-500' },
    { name: 'Teal', value: '#14B8A6', class: 'bg-teal-500' }
  ];

  const fontSizes = [
    { id: 'small', name: 'Small', size: '14px' },
    { id: 'medium', name: 'Medium', size: '16px' },
    { id: 'large', name: 'Large', size: '18px' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      {/* Theme Selection */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
            <Icon name="Palette" size={18} className="text-purple-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Theme & Colors</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {themes.map((theme) => (
            <div
              key={theme.id}
              onClick={() => handleInputChange('theme', theme.id)}
              className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                settings.theme === theme.id
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <div className="flex items-center justify-center mb-3">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                  theme.id === 'light' ? 'bg-yellow-100' :
                  theme.id === 'dark' ? 'bg-gray-800' : 'bg-blue-100'
                }`}>
                  <Icon 
                    name={theme.icon} 
                    size={24} 
                    className={
                      theme.id === 'light' ? 'text-yellow-600' :
                      theme.id === 'dark' ? 'text-white' : 'text-blue-600'
                    } 
                  />
                </div>
              </div>
              <h4 className="font-medium text-center text-foreground">{theme.name}</h4>
              <p className="text-sm text-muted-foreground text-center">
                {theme.id === 'light' && 'Clean and bright interface'}
                {theme.id === 'dark' && 'Easy on the eyes'}
                {theme.id === 'auto' && 'Follows system preference'}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Color Scheme */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
            <Icon name="Paintbrush" size={18} className="text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Primary Color</h3>
        </div>

        <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
          {colors.map((color) => (
            <button
              key={color.value}
              onClick={() => handleInputChange('primaryColor', color.value)}
              className={`w-12 h-12 rounded-lg ${color.class} relative transition-transform hover:scale-110 ${
                settings.primaryColor === color.value ? 'ring-4 ring-offset-2 ring-gray-300' : ''
              }`}
              title={color.name}
            >
              {settings.primaryColor === color.value && (
                <Icon name="Check" size={16} className="text-white absolute inset-0 m-auto" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Typography */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
            <Icon name="Type" size={18} className="text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Typography</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {fontSizes.map((size) => (
            <div
              key={size.id}
              onClick={() => handleInputChange('fontSize', size.id)}
              className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                settings.fontSize === size.id
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <div className="text-center">
                <div 
                  className="font-medium text-foreground mb-1"
                  style={{ fontSize: size.size }}
                >
                  Sample Text
                </div>
                <div className="text-sm text-muted-foreground">{size.name} ({size.size})</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Display Options */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Icon name="Layout" size={18} className="text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Display Options</h3>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex-1">
              <h4 className="font-medium text-foreground">Compact Mode</h4>
              <p className="text-sm text-muted-foreground">Reduce spacing for more content visibility</p>
            </div>
            <button
              onClick={() => handleToggle('compactMode')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.compactMode ? 'bg-primary' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.compactMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex-1">
              <h4 className="font-medium text-foreground">Animations</h4>
              <p className="text-sm text-muted-foreground">Enable smooth transitions and animations</p>
            </div>
            <button
              onClick={() => handleToggle('animations')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.animations ? 'bg-primary' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.animations ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex-1">
              <h4 className="font-medium text-foreground">Collapsed Sidebar</h4>
              <p className="text-sm text-muted-foreground">Start with sidebar collapsed by default</p>
            </div>
            <button
              onClick={() => handleToggle('sidebarCollapsed')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.sidebarCollapsed ? 'bg-primary' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.sidebarCollapsed ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Preview Section */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
            <Icon name="Eye" size={18} className="text-indigo-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Live Preview</h3>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-foreground" style={{ fontSize: fontSizes.find(f => f.id === settings.fontSize)?.size }}>
              Dashboard Preview
            </h4>
            <div 
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: settings.primaryColor }}
            ></div>
          </div>

          <div className={`space-y-3 ${settings.compactMode ? 'space-y-1' : ''}`}>
            <div className="flex items-center space-x-3">
              <div 
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: settings.primaryColor + '20', color: settings.primaryColor }}
              >
                <Icon name="Users" size={16} />
              </div>
              <div>
                <div className="font-medium text-foreground">Total Students</div>
                <div className="text-sm text-muted-foreground">145 registered</div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div 
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: settings.primaryColor + '20', color: settings.primaryColor }}
              >
                <Icon name="Home" size={16} />
              </div>
              <div>
                <div className="font-medium text-foreground">Available Rooms</div>
                <div className="text-sm text-muted-foreground">23 of 50 rooms</div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-200">
            <button 
              className={`px-4 py-2 rounded-lg font-medium text-white transition-all ${
                settings.animations ? 'transform hover:scale-105' : ''
              }`}
              style={{ backgroundColor: settings.primaryColor }}
            >
              Sample Button
            </button>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3 pt-6 border-t border-border">
        <Button
          variant="outline"
          iconName="RotateCcw"
          iconSize={16}
          onClick={() => {
            onChange({
              theme: 'light',
              primaryColor: '#3B82F6',
              fontSize: 'medium',
              compactMode: false,
              animations: true,
              sidebarCollapsed: false
            });
          }}
        >
          Reset to Defaults
        </Button>
        <Button
          variant="outline"
          iconName="Download"
          iconSize={16}
          onClick={() => {
            const themeData = JSON.stringify(settings, null, 2);
            const blob = new Blob([themeData], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'theme-settings.json';
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          Export Theme
        </Button>
        <Button
          variant="outline"
          iconName="Palette"
          iconSize={16}
          onClick={() => alert('Custom theme builder coming soon!')}
        >
          Custom Theme Builder
        </Button>
      </div>
    </motion.div>
  );
};

export default AppearanceSettings;
