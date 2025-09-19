import React, { useState } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const DeleteConfirmModal = ({ isOpen, room, onClose, onRoomDeleted }) => {
  const { apiRequest } = useAuth();
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    if (!room) return;

    try {
      setIsDeleting(true);
      setError('');

      await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/rooms/${room._id}`, {
        method: 'DELETE'
      });

      onRoomDeleted();
    } catch (error) {
      console.error('Error deleting room:', error);
      setError(error.message || 'Failed to delete room');
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen || !room) return null;

  const hasOccupants = room.current_occupancy > 0;

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-lg shadow-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-error/10 rounded-full flex items-center justify-center">
              <Icon name="AlertTriangle" size={20} className="text-error" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">Delete Room</h3>
              <p className="text-sm text-muted-foreground">This action cannot be undone</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            iconName="X"
            iconSize={20}
          />
        </div>

        <div className="p-6">
          {hasOccupants ? (
            <div className="space-y-4">
              <div className="bg-warning/10 border border-warning/30 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Icon name="AlertTriangle" size={16} className="text-warning" />
                  <span className="text-warning font-medium">Cannot Delete Room</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  This room currently has {room.current_occupancy} occupant(s) and cannot be deleted. 
                  Please reassign all students to other rooms before deleting.
                </p>
              </div>

              <div className="bg-muted/50 rounded-lg p-4">
                <h4 className="font-medium text-foreground mb-2">Room Details</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Room Number:</span>
                    <span className="text-foreground">{room.room_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Occupancy:</span>
                    <span className="text-foreground">{room.current_occupancy}/{room.capacity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Floor:</span>
                    <span className="text-foreground">{room.floor}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-foreground">
                Are you sure you want to delete <strong>Room {room.room_number}</strong>? 
                This action cannot be undone.
              </p>

              <div className="bg-muted/50 rounded-lg p-4">
                <h4 className="font-medium text-foreground mb-2">Room Details</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Room Number:</span>
                    <span className="text-foreground">{room.room_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type:</span>
                    <span className="text-foreground capitalize">{room.room_type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Capacity:</span>
                    <span className="text-foreground">{room.capacity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Floor:</span>
                    <span className="text-foreground">{room.floor}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status:</span>
                    <span className="text-foreground capitalize">{room.status}</span>
                  </div>
                </div>
              </div>

              {error && (
                <div className="bg-error/10 border border-error/30 text-error p-3 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Icon name="AlertCircle" size={16} />
                    <span className="text-sm">{error}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end space-x-3 p-6 border-t border-border bg-muted/30">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          
          {!hasOccupants && (
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
              iconName={isDeleting ? "Loader" : "Trash2"}
              iconPosition="left"
              iconSize={16}
            >
              {isDeleting ? 'Deleting...' : 'Delete Room'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
