import React, { useState } from 'react';
// Removed all component imports to isolate the issue

const DebugSettings = () => {
  const [activeTab, setActiveTab] = useState('general');

  // Simplified settings data
  const [settings, setSettings] = useState({
    hostelName: 'HostelManager Pro',
    hostelAddress: '123 University Avenue, Education City',
    contactEmail: 'admin@hostelmanager.com'
  });

  const updateSettings = (field, value) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const renderSettings = () => {
    return (
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Hostel Name
          </label>
          <input
            type="text"
            value={settings.hostelName}
            onChange={(e) => updateSettings('hostelName', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Address
          </label>
          <textarea
            value={settings.hostelAddress}
            onChange={(e) => updateSettings('hostelAddress', e.target.value)}
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Contact Email
          </label>
          <input
            type="email"
            value={settings.contactEmail}
            onChange={(e) => updateSettings('contactEmail', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Settings Debug</h1>
          <p className="text-gray-600 mt-2">Minimal settings page to test functionality</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">General Settings</h2>
          {renderSettings()}
          
          <div className="mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={() => alert('Settings would be saved here')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DebugSettings;
