import React from 'react';
import Icon from '../../../components/AppIcon';

// Helper function to format timestamps
const formatTimestamp = (timestamp) => {
  if (!timestamp) return 'Unknown date';
  
  const now = new Date();
  const date = new Date(timestamp);
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  
  // Format relative time for recent timestamps
  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin} minute${diffMin !== 1 ? 's' : ''} ago`;
  if (diffHour < 24) return `${diffHour} hour${diffHour !== 1 ? 's' : ''} ago`;
  if (diffDay < 7) return `${diffDay} day${diffDay !== 1 ? 's' : ''} ago`;
  
  // Format absolute date for older timestamps
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const HistoryTab = ({ studentId }) => {
  // State for history data
  const [historyData, setHistoryData] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);

  // Fetch history data from API
  React.useEffect(() => {
    const fetchHistoryData = async () => {
      if (!studentId) return;
      
      setLoading(true);
      setError(null);
      try {
        // TODO: Replace with actual API call to fetch student history
        // Example API call:
        // const response = await fetch(`/api/students/${studentId}/history`);
        // if (!response.ok) {
        //   throw new Error('Failed to fetch student history');
        // }
        // const data = await response.json();
        // setHistoryData(data);
        
        // For now, set empty array until API is implemented
        setHistoryData([]);
      } catch (error) {
        console.error('Error fetching student history:', error);
        setError('Failed to load student history. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchHistoryData();
  }, [studentId]);

  const getActionIcon = (type) => {
    switch (type) {
      case 'update':
        return 'Edit';
      case 'assignment':
        return 'Home';
      case 'maintenance':
        return 'Tool';
      case 'medical':
        return 'Heart';
      case 'creation':
        return 'UserPlus';
      default:
        return 'Clock';
    }
  };

  const getActionColor = (type) => {
    switch (type) {
      case 'update':
        return 'text-primary bg-primary/10';
      case 'assignment':
        return 'text-accent bg-accent/10';
      case 'maintenance':
        return 'text-success bg-success/10';
      case 'medical':
        return 'text-warning bg-warning/10';
      case 'creation':
        return 'text-secondary bg-secondary/10';
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 60) {
      return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
    } else if (hours < 24) {
      return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    } else if (days < 30) {
      return `${days} day${days !== 1 ? 's' : ''} ago`;
    } else {
      return timestamp.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* History Overview */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <Icon name="History" size={20} className="mr-2" />
          Activity History
        </h3>
        
        {loading && (
          <div className="flex justify-center items-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        )}
        
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-muted/50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-primary">{historyData.filter(h => h.type === 'update').length}</div>
              <div className="text-sm text-muted-foreground">Profile Updates</div>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-accent">{historyData.filter(h => h.type === 'assignment').length}</div>
              <div className="text-sm text-muted-foreground">Room Changes</div>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-success">{historyData.filter(h => h.type === 'payment').length}</div>
              <div className="text-sm text-muted-foreground">Payments</div>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-warning">{historyData.filter(h => h.type === 'medical').length}</div>
              <div className="text-sm text-muted-foreground">Medical Updates</div>
            </div>
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-6">Activity Timeline</h3>
        
        {loading && (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        )}
        
        {error && (
          <div className="bg-error/10 border border-error/20 text-error rounded-lg p-4 mb-4">
            <p className="flex items-center">
              <Icon name="AlertTriangle" size={16} className="mr-2" />
              {error}
            </p>
          </div>
        )}
        
        {!loading && !error && historyData.length === 0 && (
          <div className="text-center py-8">
            <Icon name="History" size={32} className="mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground">No activity history available for this student.</p>
          </div>
        )}
        
        {!loading && !error && historyData.length > 0 && (
          <div className="space-y-6">
            {historyData.map((item, index) => (
            <div key={item.id} className="relative">
              {/* Timeline line */}
              {index < historyData.length - 1 && (
                <div className="absolute left-6 top-12 w-0.5 h-16 bg-border"></div>
              )}
              
              <div className="flex items-start space-x-4">
                {/* Icon */}
                <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${getActionColor(item.type)}`}>
                  <Icon name={getActionIcon(item.type)} size={20} />
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm font-semibold text-foreground">{item.action}</h4>
                    <span className="text-xs text-muted-foreground">{formatTimestamp(item.timestamp)}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                  <div className="flex items-center text-xs text-muted-foreground mb-3">
                    <Icon name="User" size={12} className="mr-1" />
                    <span>by {item.user}</span>
                  </div>
                  
                  {/* Changes */}
                  {item.changes.length > 0 && (
                    <div className="bg-muted/30 rounded-lg p-3">
                      <div className="text-xs font-medium text-foreground mb-2">Changes Made:</div>
                      <div className="space-y-1">
                        {item.changes.map((change, changeIndex) => (
                          <div key={changeIndex} className="text-xs">
                            <span className="font-medium text-foreground">{change.field}:</span>
                            <span className="text-error line-through ml-2">{change.oldValue}</span>
                            <Icon name="ArrowRight" size={12} className="inline mx-1 text-muted-foreground" />
                            <span className="text-success">{change.newValue}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>

      {/* Export Options */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <Icon name="Download" size={20} className="mr-2" />
          Export History
        </h3>
        
        {loading && (
          <div className="flex justify-center items-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        )}
        
        {!loading && (
          <div className="flex flex-wrap gap-3">
            <button 
              disabled={historyData.length === 0} 
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-smooth ${historyData.length === 0 ? 'bg-muted text-muted-foreground cursor-not-allowed' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}
              onClick={() => {
                // TODO: Implement PDF export functionality
                // Example implementation:
                // exportHistoryAsPDF(historyData, studentId);
                alert('PDF export functionality will be implemented with the API');
              }}
            >
              <Icon name="FileText" size={16} />
              <span className="text-sm">Export as PDF</span>
            </button>
            
            <button 
              disabled={historyData.length === 0} 
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-smooth ${historyData.length === 0 ? 'bg-muted text-muted-foreground cursor-not-allowed' : 'bg-accent text-accent-foreground hover:bg-accent/90'}`}
              onClick={() => {
                // TODO: Implement CSV export functionality
                // Example implementation:
                // exportHistoryAsCSV(historyData, studentId);
                alert('CSV export functionality will be implemented with the API');
              }}
            >
              <Icon name="Table" size={16} />
              <span className="text-sm">Export as CSV</span>
            </button>
            
            <button 
              disabled={historyData.length === 0} 
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-smooth ${historyData.length === 0 ? 'bg-muted text-muted-foreground cursor-not-allowed' : 'bg-secondary text-secondary-foreground hover:bg-secondary/90'}`}
              onClick={() => {
                // TODO: Implement print functionality
                // Example implementation:
                // printHistory(historyData, studentId);
                alert('Print functionality will be implemented with the API');
              }}
            >
              <Icon name="Printer" size={16} />
              <span className="text-sm">Print History</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryTab;