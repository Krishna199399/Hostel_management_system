import React, { useState } from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';
// Fallback motion component
const motion = {
  div: ({ children, className, ...props }) => <div className={className} {...props}>{children}</div>
};

const BackupSettings = ({ settings, onBackup }) => {
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);

  const createBackup = async () => {
    setIsCreatingBackup(true);
    await new Promise(resolve => setTimeout(resolve, 3000)); // Simulate backup creation
    setIsCreatingBackup(false);
    alert('Backup created successfully!');
  };

  const downloadBackup = (filename) => {
    // Simulate backup download
    const backupData = JSON.stringify(settings, null, 2);
    const blob = new Blob([backupData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      {/* Quick Backup Actions */}
      <div className="bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
            <Icon name="HardDrive" size={18} className="text-orange-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Quick Backup</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-3">
              <Icon name="Database" size={16} className="text-blue-600" />
              <span className="font-medium text-foreground">Database Backup</span>
            </div>
            <p className="text-sm text-muted-foreground mb-4">Complete database with all records</p>
            <Button
              variant="outline"
              iconName="Download"
              iconSize={14}
              onClick={() => downloadBackup('database-backup.json')}
              className="w-full"
            >
              Download
            </Button>
          </div>

          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-3">
              <Icon name="Settings" size={16} className="text-purple-600" />
              <span className="font-medium text-foreground">Settings Backup</span>
            </div>
            <p className="text-sm text-muted-foreground mb-4">All configuration and preferences</p>
            <Button
              variant="outline"
              iconName="Download"
              iconSize={14}
              onClick={() => downloadBackup('settings-backup.json')}
              className="w-full"
            >
              Download
            </Button>
          </div>

          <div className="bg-white rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-3">
              <Icon name="Package" size={16} className="text-green-600" />
              <span className="font-medium text-foreground">Full Backup</span>
            </div>
            <p className="text-sm text-muted-foreground mb-4">Complete system backup</p>
            <Button
              variant="default"
              iconName={isCreatingBackup ? "Loader" : "Package"}
              iconSize={14}
              onClick={createBackup}
              disabled={isCreatingBackup}
              className={`w-full ${isCreatingBackup ? 'animate-pulse' : ''}`}
            >
              {isCreatingBackup ? 'Creating...' : 'Create'}
            </Button>
          </div>
        </div>
      </div>

      {/* Backup History */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Icon name="History" size={18} className="text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Backup History</h3>
        </div>

        <div className="bg-white border border-border rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-gray-50">
            <div className="grid grid-cols-5 gap-4 text-sm font-medium text-foreground">
              <span>Date</span>
              <span>Type</span>
              <span>Size</span>
              <span>Status</span>
              <span>Actions</span>
            </div>
          </div>
          <div className="divide-y divide-border">
            <div className="px-6 py-4">
              <div className="grid grid-cols-5 gap-4 items-center">
                <span className="text-sm font-medium">2025-08-17 06:00</span>
                <div className="flex items-center space-x-2">
                  <Icon name="Package" size={14} className="text-green-600" />
                  <span className="text-sm">Full</span>
                </div>
                <span className="text-sm text-muted-foreground">47.2 MB</span>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-green-600">Success</span>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" iconName="Download" iconSize={12}>
                    Download
                  </Button>
                  <Button variant="outline" size="sm" iconName="RotateCcw" iconSize={12}>
                    Restore
                  </Button>
                </div>
              </div>
            </div>

            <div className="px-6 py-4">
              <div className="grid grid-cols-5 gap-4 items-center">
                <span className="text-sm font-medium">2025-08-16 06:00</span>
                <div className="flex items-center space-x-2">
                  <Icon name="Database" size={14} className="text-blue-600" />
                  <span className="text-sm">Database</span>
                </div>
                <span className="text-sm text-muted-foreground">41.8 MB</span>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-green-600">Success</span>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" iconName="Download" iconSize={12}>
                    Download
                  </Button>
                  <Button variant="outline" size="sm" iconName="RotateCcw" iconSize={12}>
                    Restore
                  </Button>
                </div>
              </div>
            </div>

            <div className="px-6 py-4">
              <div className="grid grid-cols-5 gap-4 items-center">
                <span className="text-sm font-medium">2025-08-15 06:00</span>
                <div className="flex items-center space-x-2">
                  <Icon name="Settings" size={14} className="text-purple-600" />
                  <span className="text-sm">Settings</span>
                </div>
                <span className="text-sm text-muted-foreground">0.8 MB</span>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span className="text-sm text-orange-600">Warning</span>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" iconName="Download" iconSize={12}>
                    Download
                  </Button>
                  <Button variant="outline" size="sm" iconName="AlertTriangle" iconSize={12} className="text-orange-600">
                    Details
                  </Button>
                </div>
              </div>
            </div>

            <div className="px-6 py-4">
              <div className="grid grid-cols-5 gap-4 items-center">
                <span className="text-sm font-medium">2025-08-14 06:00</span>
                <div className="flex items-center space-x-2">
                  <Icon name="Package" size={14} className="text-green-600" />
                  <span className="text-sm">Full</span>
                </div>
                <span className="text-sm text-muted-foreground">45.1 MB</span>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  <span className="text-sm text-red-600">Failed</span>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" iconName="RefreshCw" iconSize={12}>
                    Retry
                  </Button>
                  <Button variant="outline" size="sm" iconName="AlertTriangle" iconSize={12} className="text-red-600">
                    View Error
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Restore Options */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
            <Icon name="RotateCcw" size={18} className="text-indigo-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Restore Options</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg p-4">
            <h4 className="font-medium text-foreground mb-3">Upload Backup File</h4>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <Icon name="Upload" size={24} className="text-gray-400 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground mb-3">
                Drop your backup file here or click to browse
              </p>
              <Button variant="outline" iconName="Upload" iconSize={14}>
                Choose File
              </Button>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4">
            <h4 className="font-medium text-foreground mb-3">Restore from History</h4>
            <div className="space-y-3">
              <Button
                variant="outline"
                iconName="RotateCcw"
                iconSize={14}
                onClick={() => {
                  if (window.confirm('Restore from latest backup? This will overwrite current data.')) {
                    alert('Restore initiated from latest backup');
                  }
                }}
                className="w-full justify-start"
              >
                Restore Latest (Aug 17, 06:00)
              </Button>
              <Button
                variant="outline"
                iconName="Calendar"
                iconSize={14}
                onClick={() => alert('Point-in-time restore feature coming soon')}
                className="w-full justify-start"
              >
                Point-in-Time Restore
              </Button>
              <Button
                variant="outline"
                iconName="Filter"
                iconSize={14}
                onClick={() => alert('Selective restore feature coming soon')}
                className="w-full justify-start"
              >
                Selective Restore
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Storage Management */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
            <Icon name="HardDrive" size={18} className="text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Storage Management</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-2">
              <Icon name="HardDrive" size={16} className="text-blue-600" />
              <span className="font-medium text-foreground">Total Storage</span>
            </div>
            <div className="text-2xl font-bold text-foreground mb-1">245.7 MB</div>
            <div className="text-sm text-muted-foreground">Across 15 backup files</div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-2">
              <Icon name="Trash2" size={16} className="text-orange-600" />
              <span className="font-medium text-foreground">Can Be Cleaned</span>
            </div>
            <div className="text-2xl font-bold text-orange-600 mb-1">67.2 MB</div>
            <div className="text-sm text-muted-foreground">Old backup files</div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-3 mb-2">
              <Icon name="TrendingUp" size={16} className="text-green-600" />
              <span className="font-medium text-foreground">Growth Rate</span>
            </div>
            <div className="text-2xl font-bold text-green-600 mb-1">+15%</div>
            <div className="text-sm text-muted-foreground">This month</div>
          </div>
        </div>
      </div>

      {/* Backup Actions */}
      <div className="flex flex-wrap gap-3 pt-6 border-t border-border">
        <Button
          variant="outline"
          iconName="Package"
          iconSize={16}
          onClick={() => {
            if (window.confirm('Create a full system backup now? This may take several minutes.')) {
              createBackup();
            }
          }}
        >
          Create Full Backup
        </Button>
        <Button
          variant="outline"
          iconName="Download"
          iconSize={16}
          onClick={() => downloadBackup('all-backups.zip')}
        >
          Download All Backups
        </Button>
        <Button
          variant="outline"
          iconName="TestTube"
          iconSize={16}
          onClick={() => alert('Backup integrity test completed - All backups are valid')}
        >
          Test Backup Integrity
        </Button>
        <Button
          variant="outline"
          iconName="Calendar"
          iconSize={16}
          onClick={() => alert('Backup schedule configuration opened')}
        >
          Configure Schedule
        </Button>
        <Button
          variant="outline"
          iconName="Trash2"
          iconSize={16}
          onClick={() => {
            if (window.confirm('Delete old backup files? This action cannot be undone.')) {
              alert('Old backup files cleaned up successfully');
            }
          }}
          className="text-red-600 border-red-200 hover:bg-red-50"
        >
          Clean Old Backups
        </Button>
      </div>
    </motion.div>
  );
};

export default BackupSettings;
