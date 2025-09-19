import React from 'react';
import Icon from '../../components/AppIcon';

const DebugInfo = ({ roomId, error, responseData, isVisible }) => {
  if (!isVisible) return null;

  return (
    <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
      <div className="flex items-center gap-2 mb-3">
        <Icon name="Info" size={16} className="text-blue-600" />
        <span className="text-blue-800 font-medium">Debug Information</span>
      </div>
      
      <div className="space-y-2 text-sm">
        <div>
          <span className="font-medium text-blue-800">Room ID from URL:</span>
          <span className="ml-2 text-blue-700 font-mono bg-blue-100 px-2 py-1 rounded">
            {roomId || 'undefined'}
          </span>
        </div>
        
        <div>
          <span className="font-medium text-blue-800">API Endpoint:</span>
          <span className="ml-2 text-blue-700 font-mono bg-blue-100 px-2 py-1 rounded">
            {`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/rooms/${roomId}`}
          </span>
        </div>
        
        {error && (
          <div>
            <span className="font-medium text-red-800">Error Message:</span>
            <span className="ml-2 text-red-700">{error}</span>
          </div>
        )}
        
        {responseData && (
          <div>
            <span className="font-medium text-blue-800">API Response:</span>
            <pre className="mt-1 text-xs text-blue-700 bg-blue-100 p-2 rounded overflow-auto max-h-32">
              {JSON.stringify(responseData, null, 2)}
            </pre>
          </div>
        )}
        
        <div className="text-xs text-blue-600 mt-2">
          💡 <strong>Tip:</strong> Check the browser's Network tab in DevTools to see the actual API request
        </div>
      </div>
    </div>
  );
};

export default DebugInfo;
