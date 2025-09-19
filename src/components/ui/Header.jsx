import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Icon from '../AppIcon';
import Button from './Button';

const Header = () => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { currentUser, logout } = useAuth();

  const navigate = useNavigate();
  
  const navigationItems = [
    { label: 'Dashboard', path: '/admin-dashboard', icon: 'LayoutDashboard' },
    { label: 'Students', path: '/students', icon: 'Users' },
    { label: 'Rooms', path: '/room-management', icon: 'Home' },
    { label: 'Reports', path: '/reports', icon: 'BarChart3' },
    { label: 'Settings', path: '/settings', icon: 'Settings' },
  ];

  const userMenuItems = [
    { label: 'Profile Settings', icon: 'Settings', path: '/profile-settings' },
    { label: 'Help & Support', icon: 'HelpCircle', path: '/help-support' },
    { label: 'Logout', icon: 'LogOut', action: 'logout' },
  ];

  const handleUserMenuToggle = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  const handleMobileMenuToggle = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleLogout = () => {
    console.log('Logging out...');
    logout(); // This will handle token removal and navigation
    setIsUserMenuOpen(false);
  };

  const handleNavigation = (path) => {
    // Handle navigation logic
    console.log('Navigating to:', path);
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  const handleUserMenuAction = (action, path) => {
    if (action === 'logout') {
      handleLogout();
    } else if (path) {
      navigate(path);
      setIsUserMenuOpen(false);
    } else {
      setIsUserMenuOpen(false);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 bg-card border-b border-border z-1000">
      <div className="flex items-center justify-between h-16 px-6">
        {/* Logo Section */}
        <div className="flex items-center">
          <div 
            className="flex items-center cursor-pointer"
            onClick={() => handleNavigation('/admin-dashboard')}
          >
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mr-3">
              <Icon name="Building2" size={20} color="white" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-semibold text-foreground">HostelManager</span>
              <span className="text-xs text-muted-foreground -mt-1">Admin Portal</span>
            </div>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          {navigationItems.map((item) => (
            <button
              key={item.path}
              onClick={() => handleNavigation(item.path)}
              className="flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-smooth"
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Right Section */}
        <div className="flex items-center space-x-4">
          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={handleUserMenuToggle}
              className="flex items-center space-x-2 p-2 rounded-md hover:bg-muted transition-smooth"
            >
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <Icon name="User" size={16} color="white" />
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-sm font-medium text-foreground">{currentUser?.name || 'Admin User'}</div>
                <div className="text-xs text-muted-foreground">{currentUser?.email || 'admin@hostelmanager.com'}</div>
              </div>
              <Icon 
                name="ChevronDown" 
                size={16} 
                className={`text-muted-foreground transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {/* User Dropdown Menu */}
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-popover border border-border rounded-md shadow-elevation-2 z-1010">
                <div className="p-3 border-b border-border">
                  <div className="text-sm font-medium text-popover-foreground">{currentUser?.name || 'Admin User'}</div>
                  <div className="text-xs text-muted-foreground">{currentUser?.email || 'admin@hostelmanager.com'}</div>
                </div>
                <div className="py-1">
                  {userMenuItems.map((item, index) => (
                    <button
                      key={index}
                      onClick={() => handleUserMenuAction(item.action, item.path)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 text-sm hover:bg-muted transition-smooth ${
                        item.action === 'logout' ? 'text-red-500 hover:text-red-600' : 'text-popover-foreground'
                      }`}
                    >
                      <Icon name={item.icon} size={16} className={item.action === 'logout' ? 'text-red-500' : ''} />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={handleMobileMenuToggle}
            className="md:hidden p-2 rounded-md hover:bg-muted transition-smooth"
          >
            <Icon name={isMobileMenuOpen ? "X" : "Menu"} size={20} />
          </button>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-card border-t border-border">
          <nav className="px-4 py-3 space-y-1">
            {navigationItems.map((item) => (
              <button
                key={item.path}
                onClick={() => handleNavigation(item.path)}
                className="w-full flex items-center space-x-3 px-3 py-3 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-smooth"
              >
                <Icon name={item.icon} size={18} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* Overlay for mobile menu */}
      {(isUserMenuOpen || isMobileMenuOpen) && (
        <div 
          className="fixed inset-0 z-999"
          onClick={() => {
            setIsUserMenuOpen(false);
            setIsMobileMenuOpen(false);
          }}
        />
      )}
    </header>
  );
};

export default Header;