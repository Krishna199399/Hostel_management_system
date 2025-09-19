import React from 'react';
import Icon from '../../../components/AppIcon';

const LoginHeader = () => {
  const handleLogoClick = () => {
    console.log('Logo clicked - Navigate to home');
  };

  return (
    <header className="w-full bg-card border-b border-border">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo Section */}
          <div 
            className="flex items-center cursor-pointer"
            onClick={handleLogoClick}
          >
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center mr-3">
              <Icon name="Building2" size={24} color="white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-foreground">HostelManager</span>
              <span className="text-xs text-muted-foreground -mt-1">Student Management System</span>
            </div>
          </div>

          {/* Right Section - Help Link */}
          <div className="flex items-center space-x-4">
            <button className="flex items-center space-x-2 text-sm text-muted-foreground hover:text-foreground transition-smooth">
              <Icon name="HelpCircle" size={16} />
              <span className="hidden sm:inline">Need Help?</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default LoginHeader;