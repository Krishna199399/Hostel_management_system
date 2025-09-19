import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const BulkActionsBar = ({ selectedCount, onBulkAction, onClearSelection }) => {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  if (selectedCount === 0) return null;

  const bulkActions = [
    {
      id: 'export',
      label: 'Export Selected',
      icon: 'Download',
      variant: 'outline'
    },
    {
      id: 'update-fee-status',
      label: 'Update Fee Status',
      icon: 'DollarSign',
      variant: 'outline'
    },
    {
      id: 'send-notification',
      label: 'Send Notification',
      icon: 'Bell',
      variant: 'outline'
    },
    {
      id: 'delete',
      label: 'Delete Selected',
      icon: 'Trash2',
      variant: 'destructive'
    }
  ];

  const handleBulkAction = (actionId) => {
    if (actionId === 'delete') {
      setPendingAction(actionId);
      setShowConfirmDialog(true);
    } else {
      onBulkAction(actionId);
    }
  };

  const confirmAction = () => {
    if (pendingAction) {
      onBulkAction(pendingAction);
    }
    setShowConfirmDialog(false);
    setPendingAction(null);
  };

  const cancelAction = () => {
    setShowConfirmDialog(false);
    setPendingAction(null);
  };

  return (
    <>
      <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-card border border-border rounded-lg shadow-elevation-3 p-4 z-1020">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Icon name="CheckSquare" size={20} className="text-primary" />
            <span className="text-sm font-medium text-foreground">
              {selectedCount} student{selectedCount !== 1 ? 's' : ''} selected
            </span>
          </div>

          <div className="h-6 w-px bg-border" />

          <div className="flex items-center space-x-2">
            {bulkActions.map((action) => (
              <Button
                key={action.id}
                variant={action.variant}
                size="sm"
                onClick={() => handleBulkAction(action.id)}
                iconName={action.icon}
                iconPosition="left"
                iconSize={16}
              >
                {action.label}
              </Button>
            ))}
          </div>

          <div className="h-6 w-px bg-border" />

          <Button
            variant="ghost"
            size="sm"
            onClick={onClearSelection}
            iconName="X"
            iconSize={16}
          >
            Clear
          </Button>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-1030 flex items-center justify-center">
          <div className="bg-card border border-border rounded-lg p-6 max-w-md w-full mx-4 shadow-elevation-3">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-error/10 rounded-full flex items-center justify-center">
                <Icon name="AlertTriangle" size={20} className="text-error" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">Confirm Bulk Delete</h3>
                <p className="text-sm text-muted-foreground">
                  This action cannot be undone
                </p>
              </div>
            </div>

            <p className="text-sm text-foreground mb-6">
              Are you sure you want to delete {selectedCount} selected student{selectedCount !== 1 ? 's' : ''}? 
              This will permanently remove their records from the system.
            </p>

            <div className="flex justify-end space-x-3">
              <Button
                variant="outline"
                onClick={cancelAction}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={confirmAction}
                iconName="Trash2"
                iconPosition="left"
                iconSize={16}
              >
                Delete {selectedCount} Student{selectedCount !== 1 ? 's' : ''}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BulkActionsBar;