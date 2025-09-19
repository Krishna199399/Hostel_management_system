import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const QuickActions = ({ student, onEdit, onPrint, onExportPDF, onDelete }) => {
  const handleCall = (phone) => {
    window.open(`tel:${phone}`, '_self');
  };

  const handleEmail = (email) => {
    window.open(`mailto:${email}`, '_self');
  };

  const quickActionItems = [
    {
      label: 'Edit Profile',
      icon: 'Edit',
      variant: 'default',
      onClick: onEdit
    },
    {
      label: 'Print Record',
      icon: 'Printer',
      variant: 'outline',
      onClick: onPrint
    },
    {
      label: 'Export PDF',
      icon: 'Download',
      variant: 'outline',
      onClick: onExportPDF
    },
    {
      label: 'Call Student',
      icon: 'Phone',
      variant: 'outline',
      onClick: () => handleCall(student.phone)
    },
    {
      label: 'Send Email',
      icon: 'Mail',
      variant: 'outline',
      onClick: () => handleEmail(student.email)
    },
    {
      label: 'Delete Record',
      icon: 'Trash2',
      variant: 'destructive',
      onClick: onDelete
    }
  ];


  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Icon name="Zap" size={20} className="text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Quick Actions</h2>
        </div>
        
        <div className="space-y-2">
          {quickActionItems.map((action, index) => (
            <Button
              key={index}
              variant={action.variant}
              size="sm"
              fullWidth
              onClick={action.onClick}
              iconName={action.icon}
              iconPosition="left"
              iconSize={16}
            >
              {action.label}
            </Button>
          ))}
        </div>
      </div>

    </div>
  );
};

export default QuickActions;