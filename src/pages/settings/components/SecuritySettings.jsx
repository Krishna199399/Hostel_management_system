import React, { useState } from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';
// Fallback motion component
const motion = {
  div: ({ children, className, ...props }) => <div className={className} {...props}>{children}</div>
};

const SecuritySettings = ({ settings, onChange }) => {
  const [showBackupKey, setShowBackupKey] = useState(false);

  const handleInputChange = (field, value) => {
    onChange({ [field]: value });
  };

  const handleToggle = (field) => {
    handleInputChange(field, !settings[field]);
  };

  const generateBackupKey = () => {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 32; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    handleInputChange('backupKey', result);
    alert('New backup key generated! Please save it securely.');
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  const Toggle = ({ checked, onChange, label, description }) => (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
      <div className="flex-1">
        <h4 className="font-medium text-foreground">{label}</h4>
        <p className="text-sm text-muted-foreground">{description}</p>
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
      {/* Authentication Settings */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
            <Icon name="Lock" size={18} className="text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Authentication Settings</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Password Expiry (Days)
            </label>
            <input
              type="number"
              min="30"
              max="365"
              value={settings.passwordExpiry}
              onChange={(e) => handleInputChange('passwordExpiry', parseInt(e.target.value))}
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Users will be required to change password after this period
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Session Timeout (Minutes)
            </label>
            <input
              type="number"
              min="5"
              max="480"
              value={settings.sessionTimeout}
              onChange={(e) => handleInputChange('sessionTimeout', parseInt(e.target.value))}
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Automatic logout after inactivity period
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Max Login Attempts
            </label>
            <select
              value={settings.loginAttempts}
              onChange={(e) => handleInputChange('loginAttempts', parseInt(e.target.value))}
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            >
              <option value={3}>3 attempts</option>
              <option value={5}>5 attempts</option>
              <option value={10}>10 attempts</option>
            </select>
            <p className="text-xs text-muted-foreground mt-1">
              Account lockout after failed attempts
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              IP Whitelist
            </label>
            <textarea
              value={settings.ipWhitelist}
              onChange={(e) => handleInputChange('ipWhitelist', e.target.value)}
              placeholder="192.168.1.0/24&#10;10.0.0.0/8"
              rows={3}
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors resize-none"
            />
            <p className="text-xs text-muted-foreground mt-1">
              One IP range per line (CIDR format)
            </p>
          </div>
        </div>
      </div>

      {/* Security Features */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
            <Icon name="Shield" size={18} className="text-yellow-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Security Features</h3>
        </div>

        <div className="space-y-4">
          <Toggle
            checked={settings.twoFactorAuth}
            onChange={() => handleToggle('twoFactorAuth')}
            label="Two-Factor Authentication"
            description="Require additional verification code for login"
          />

          <Toggle
            checked={settings.autoLockout}
            onChange={() => handleToggle('autoLockout')}
            label="Auto Account Lockout"
            description="Automatically lock accounts after failed login attempts"
          />
        </div>
      </div>

      {/* Backup Recovery Key */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
            <Icon name="Key" size={18} className="text-purple-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Recovery & Backup</h3>
        </div>

        <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-6">
          <div className="mb-4">
            <h4 className="font-semibold text-foreground mb-2">Master Backup Key</h4>
            <p className="text-sm text-muted-foreground">
              This key can be used to recover your account and data in case of emergency. 
              Store it in a secure location.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="flex-1">
                <input
                  type={showBackupKey ? "text" : "password"}
                  value={settings.backupKey}
                  readOnly
                  className="w-full px-4 py-3 bg-white border border-border rounded-lg font-mono text-sm"
                />
              </div>
              <Button
                variant="outline"
                iconName={showBackupKey ? "EyeOff" : "Eye"}
                iconSize={16}
                onClick={() => setShowBackupKey(!showBackupKey)}
              >
                {showBackupKey ? 'Hide' : 'Show'}
              </Button>
              <Button
                variant="outline"
                iconName="Copy"
                iconSize={16}
                onClick={() => copyToClipboard(settings.backupKey)}
              >
                Copy
              </Button>
            </div>

            <div className="flex space-x-3">
              <Button
                variant="outline"
                iconName="RefreshCw"
                iconSize={16}
                onClick={generateBackupKey}
                className="text-orange-600 border-orange-200 hover:bg-orange-50"
              >
                Generate New Key
              </Button>
              <Button
                variant="outline"
                iconName="Download"
                iconSize={16}
                onClick={() => {
                  const element = document.createElement('a');
                  const file = new Blob([`Hostel Manager Backup Key: ${settings.backupKey}\nGenerated: ${new Date().toISOString()}`], 
                    { type: 'text/plain' });
                  element.href = URL.createObjectURL(file);
                  element.download = 'hostel-manager-backup-key.txt';
                  element.click();
                }}
              >
                Download Key
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Security Status */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
            <Icon name="CheckCircle" size={18} className="text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Security Status</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Password Strength</span>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium text-green-600">Strong</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">2FA Status</span>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${settings.twoFactorAuth ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                <span className={`text-sm font-medium ${settings.twoFactorAuth ? 'text-green-600' : 'text-orange-600'}`}>
                  {settings.twoFactorAuth ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Account Lockout</span>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${settings.autoLockout ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className={`text-sm font-medium ${settings.autoLockout ? 'text-green-600' : 'text-red-600'}`}>
                  {settings.autoLockout ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Session Security</span>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium text-green-600">Secure</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">IP Whitelist</span>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${settings.ipWhitelist ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                <span className={`text-sm font-medium ${settings.ipWhitelist ? 'text-green-600' : 'text-gray-600'}`}>
                  {settings.ipWhitelist ? 'Configured' : 'Not Set'}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Backup Key</span>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium text-green-600">Available</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Security Actions */}
      <div className="flex flex-wrap gap-3 pt-6 border-t border-border">
        <Button
          variant="outline"
          iconName="Shield"
          iconSize={16}
          onClick={() => alert('Security audit initiated')}
        >
          Run Security Audit
        </Button>
        <Button
          variant="outline"
          iconName="Activity"
          iconSize={16}
          onClick={() => alert('Showing recent login activity')}
        >
          View Login Activity
        </Button>
        <Button
          variant="outline"
          iconName="AlertTriangle"
          iconSize={16}
          onClick={() => alert('Clearing all active sessions')}
          className="text-red-600 border-red-200 hover:bg-red-50"
        >
          Clear All Sessions
        </Button>
      </div>
    </motion.div>
  );
};

export default SecuritySettings;
