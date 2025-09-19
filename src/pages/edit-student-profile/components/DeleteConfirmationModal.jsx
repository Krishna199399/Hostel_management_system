import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const DeleteConfirmationModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  studentName, 
  studentId,
  isDeleting = false 
}) => {
  const [confirmationText, setConfirmationText] = React.useState('');
  const [isConfirmed, setIsConfirmed] = React.useState(false);

  const requiredText = 'DELETE';

  React.useEffect(() => {
    setIsConfirmed(confirmationText === requiredText);
  }, [confirmationText]);

  React.useEffect(() => {
    if (isOpen) {
      setConfirmationText('');
      setIsConfirmed(false);
    }
  }, [isOpen]);

  const handleConfirm = () => {
    if (isConfirmed && onConfirm) {
      onConfirm();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-1040 flex items-center justify-center p-4">
      <div 
        className="bg-card border border-border rounded-lg shadow-elevation-3 max-w-md w-full"
        onKeyDown={handleKeyDown}
        tabIndex={-1}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-error/10 rounded-full flex items-center justify-center">
              <Icon name="AlertTriangle" size={20} className="text-error" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">Delete Student</h3>
              <p className="text-sm text-muted-foreground">This action cannot be undone</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="p-2 hover:bg-muted rounded-lg transition-smooth"
          >
            <Icon name="X" size={20} className="text-muted-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-6">
            <p className="text-sm text-foreground mb-4">
              You are about to permanently delete the student record for:
            </p>
            <div className="bg-muted/50 rounded-lg p-4 border-l-4 border-error">
              <div className="font-semibold text-foreground">{studentName}</div>
              <div className="text-sm text-muted-foreground">Student ID: {studentId}</div>
            </div>
          </div>

          <div className="mb-6">
            <div className="bg-error/5 border border-error/20 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Icon name="AlertCircle" size={16} className="text-error mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-medium text-error mb-2">Warning: This will permanently:</p>
                  <ul className="text-error/80 space-y-1 text-xs">
                    <li>• Remove all student personal information</li>
                    <li>• Delete hostel assignment records</li>
                    <li>• Remove guardian and contact information</li>
                    <li>• Delete payment history and fee records</li>
                    <li>• Remove all activity logs and history</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <Input
              label={`Type "${requiredText}" to confirm deletion`}
              type="text"
              value={confirmationText}
              onChange={(e) => setConfirmationText(e.target.value.toUpperCase())}
              placeholder="Type DELETE here"
              disabled={isDeleting}
              className="font-mono"
            />
            {confirmationText && !isConfirmed && (
              <p className="text-xs text-error mt-1">
                Please type "{requiredText}" exactly to confirm
              </p>
            )}
          </div>

          <div className="bg-muted/30 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Icon name="Info" size={16} />
              <span>Consider exporting student data before deletion if needed for records.</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-border">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={!isConfirmed || isDeleting}
            loading={isDeleting}
            iconName="Trash2"
            iconPosition="left"
          >
            {isDeleting ? 'Deleting...' : 'Delete Student'}
          </Button>
        </div>
      </div>

      {/* Click outside to close */}
      <div 
        className="absolute inset-0 -z-10"
        onClick={onClose}
      />
    </div>
  );
};

export default DeleteConfirmationModal;