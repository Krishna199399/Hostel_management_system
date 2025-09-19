import React from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/AppIcon';

const QuickActions = ({ actions }) => {
  const navigate = useNavigate();

  const handleActionClick = (path) => {
    navigate(path);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {actions.map((action, index) => (
          <div 
            key={index} 
            className="bg-card border border-border rounded-lg p-4 flex items-center space-x-4 cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => handleActionClick(action.path)}
          >
            <div className={`w-10 h-10 rounded-full bg-${action.color}/10 flex items-center justify-center`}>
              <Icon name={action.icon} size={20} className={`text-${action.color}`} />
            </div>
            <div>
              <h3 className="text-sm font-medium text-foreground">{action.title}</h3>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;