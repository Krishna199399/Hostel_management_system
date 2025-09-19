import React from 'react';
import Icon from '../AppIcon';

const Breadcrumb = ({ items = [] }) => {
  const handleNavigation = (path) => {
    if (path) {
      console.log('Navigating to:', path);
      // Handle navigation logic here
    }
  };

  // Default breadcrumb structure if no items provided
  const defaultItems = [
    { label: 'Dashboard', path: '/student-dashboard' },
    { label: 'Current Page' }
  ];

  const breadcrumbItems = items.length > 0 ? items : defaultItems;

  return (
    <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-6" aria-label="Breadcrumb">
      <Icon name="Home" size={16} className="text-muted-foreground" />
      
      {breadcrumbItems.map((item, index) => (
        <React.Fragment key={index}>
          {index > 0 && (
            <Icon name="ChevronRight" size={14} className="text-muted-foreground" />
          )}
          
          {item.path && index < breadcrumbItems.length - 1 ? (
            <button
              onClick={() => handleNavigation(item.path)}
              className="hover:text-foreground transition-smooth font-medium"
            >
              {item.label}
            </button>
          ) : (
            <span className={index === breadcrumbItems.length - 1 ? 'text-foreground font-medium' : 'font-medium'}>
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumb;