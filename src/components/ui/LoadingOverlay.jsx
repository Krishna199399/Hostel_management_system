import React from 'react';
import Icon from '../AppIcon';

const LoadingOverlay = ({ 
  isVisible = false, 
  message = 'Loading...', 
  progress = null,
  type = 'spinner' // 'spinner', 'progress', 'upload'
}) => {
  if (!isVisible) return null;

  const renderLoadingContent = () => {
    switch (type) {
      case 'progress':
        return (
          <div className="flex flex-col items-center space-y-4">
            <div className="w-12 h-12 border-4 border-muted border-t-primary rounded-full animate-spin" />
            <div className="text-center">
              <div className="text-sm font-medium text-foreground mb-2">{message}</div>
              {progress !== null && (
                <div className="w-64 bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                  />
                </div>
              )}
              {progress !== null && (
                <div className="text-xs text-muted-foreground mt-1">
                  {Math.round(progress)}% complete
                </div>
              )}
            </div>
          </div>
        );
      
      case 'upload':
        return (
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-muted border-t-accent rounded-full animate-spin" />
              <Icon 
                name="Upload" 
                size={24} 
                className="absolute inset-0 m-auto text-accent"
              />
            </div>
            <div className="text-center">
              <div className="text-sm font-medium text-foreground mb-1">{message}</div>
              <div className="text-xs text-muted-foreground">Please wait while we process your request</div>
            </div>
          </div>
        );
      
      default:
        return (
          <div className="flex flex-col items-center space-y-4">
            <div className="w-10 h-10 border-4 border-muted border-t-primary rounded-full animate-spin" />
            <div className="text-sm font-medium text-foreground">{message}</div>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-1030 flex items-center justify-center">
      <div className="bg-card border border-border rounded-lg p-8 shadow-elevation-3 max-w-sm w-full mx-4">
        {renderLoadingContent()}
      </div>
    </div>
  );
};

export default LoadingOverlay;