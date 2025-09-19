import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Icon from '../../../components/AppIcon';

const EditRoomModal = ({ isOpen, room, onClose, onRoomUpdated }) => {
  const { apiRequest } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    room_number: '',
    floor: '',
    room_type: '',
    capacity: '',
    description: '',
    status: '',
    amenities: []
  });
  const [amenityInput, setAmenityInput] = useState('');

  const roomTypeOptions = [
    { value: 'single', label: 'Single Room (1 bed)' },
    { value: 'double', label: 'Double Room (2 beds)' },
    { value: 'triple', label: 'Triple Room (3 beds)' },
    { value: 'quad', label: 'Quad Room (4 beds)' }
  ];

  const statusOptions = [
    { value: 'available', label: 'Available' },
    { value: 'maintenance', label: 'Maintenance' },
  ];

  const floorOptions = [];
  for (let i = 1; i <= 10; i++) {
    floorOptions.push({ value: i.toString(), label: `Floor ${i}` });
  }

  const capacityOptions = [
    { value: '1', label: '1 bed' },
    { value: '2', label: '2 beds' },
    { value: '3', label: '3 beds' },
    { value: '4', label: '4 beds' },
    { value: '5', label: '5 beds' },
    { value: '6', label: '6 beds' }
  ];

  const commonAmenities = [
    'AC', 'WiFi', 'Study Table', 'Wardrobe', 'Balcony', 'Attached Bathroom', 
    'Fan', 'Chair', 'Bookshelf', 'Mirror', 'Laundry Access', 'Common Kitchen'
  ];

  // Populate form when room changes
  useEffect(() => {
    if (room) {
      setFormData({
        room_number: room.room_number || '',
        floor: room.floor?.toString() || '',
        room_type: room.room_type || '',
        capacity: room.capacity?.toString() || '',
        description: room.description || '',
        status: room.status || '',
        amenities: room.amenities || []
      });
    }
  }, [room]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddAmenity = (amenity) => {
    if (amenity && !formData.amenities.includes(amenity)) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, amenity]
      }));
    }
    setAmenityInput('');
  };

  const handleRemoveAmenity = (amenityToRemove) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter(amenity => amenity !== amenityToRemove)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/rooms/${room._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          floor: parseInt(formData.floor),
          capacity: parseInt(formData.capacity)
        })
      });

      onRoomUpdated();
    } catch (error) {
      console.error('Error updating room:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen || !room) return null;

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-1040 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-xl shadow-elevation-3 w-full max-w-3xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary/10 to-primary/5 px-8 py-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Icon name="Home" size={24} className="text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">Edit Room {room.room_number}</h2>
                <p className="text-muted-foreground">Update room information and manage amenities</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              iconName="X"
              iconSize={20}
              className="h-10 w-10"
            />
          </div>
        </div>

        {/* Content */}
        <div className="max-h-[calc(90vh-120px)] overflow-y-auto scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent hover:scrollbar-thumb-muted-foreground/30">
          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <Icon name="AlertCircle" size={20} className="text-red-600" />
                  <span className="text-red-800">{error}</span>
                </div>
              </div>
            )}

            {/* Occupancy Warning */}
            {room.current_occupancy > 0 && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <Icon name="AlertTriangle" size={20} className="text-amber-600" />
                  <div className="text-amber-800">
                    <p className="font-medium">Room Currently Occupied</p>
                    <p className="text-sm mt-1">
                      This room currently has {room.current_occupancy} occupant(s). 
                      Capacity changes may affect current residents.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Basic Information */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Icon name="Info" size={18} className="text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground">Basic Information</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Room Number"
                  placeholder="e.g., 101, A-205"
                  value={formData.room_number}
                  onChange={(e) => handleInputChange('room_number', e.target.value)}
                  required
                />
                
                <Select
                  label="Floor"
                  options={floorOptions}
                  value={formData.floor}
                  onChange={(value) => handleInputChange('floor', value)}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Select
                  label="Room Type"
                  options={roomTypeOptions}
                  value={formData.room_type}
                  onChange={(value) => handleInputChange('room_type', value)}
                  required
                />
                
                <Select
                  label="Capacity"
                  options={capacityOptions}
                  value={formData.capacity}
                  onChange={(value) => handleInputChange('capacity', value)}
                  required
                />

                <Select
                  label="Status"
                  options={statusOptions}
                  value={formData.status}
                  onChange={(value) => handleInputChange('status', value)}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Description
                </label>
                <textarea
                  placeholder="Optional description of the room..."
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="w-full min-h-[100px] px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-smooth resize-none"
                  rows={4}
                />
              </div>
            </div>

            {/* Amenities Section */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Icon name="Star" size={18} className="text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground">Amenities</h3>
              </div>
              
              {/* Quick Add Amenities */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-3">
                    Common Amenities
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {commonAmenities.map((amenity) => (
                      <button
                        key={amenity}
                        type="button"
                        onClick={() => handleAddAmenity(amenity)}
                        disabled={formData.amenities.includes(amenity)}
                        className={`flex items-center justify-center px-4 py-3 text-sm font-medium rounded-lg border transition-all duration-200 ${
                          formData.amenities.includes(amenity)
                            ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                            : 'bg-card text-foreground border-border hover:bg-muted hover:border-muted-foreground/20'
                        }`}
                      >
                        {formData.amenities.includes(amenity) && (
                          <Icon name="Check" size={14} className="mr-2" />
                        )}
                        {amenity}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Amenity Input */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-3">
                    Add Custom Amenity
                  </label>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      placeholder="Enter custom amenity"
                      value={amenityInput}
                      onChange={(e) => setAmenityInput(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddAmenity(amenityInput);
                        }
                      }}
                      className="flex-1 px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleAddAmenity(amenityInput)}
                      iconName="Plus"
                      iconSize={16}
                      disabled={!amenityInput.trim()}
                    >
                      Add
                    </Button>
                  </div>
                </div>

                {/* Selected Amenities */}
                {formData.amenities.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-3">
                      Selected Amenities ({formData.amenities.length})
                    </label>
                    <div className="bg-muted/30 rounded-lg p-4">
                      <div className="flex flex-wrap gap-2">
                        {formData.amenities.map((amenity) => (
                          <div
                            key={amenity}
                            className="flex items-center gap-2 px-3 py-2 bg-primary/10 text-primary border border-primary/20 rounded-lg text-sm font-medium"
                          >
                            <Icon name="Check" size={12} />
                            {amenity}
                            <button
                              type="button"
                              onClick={() => handleRemoveAmenity(amenity)}
                              className="ml-1 hover:bg-primary/20 rounded-full p-1 transition-colors"
                            >
                              <Icon name="X" size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex flex-col sm:flex-row gap-4 sm:justify-end pt-6 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isLoading}
                iconName="X"
                iconPosition="left"
                className="sm:order-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="default"
                disabled={isLoading}
                iconName={isLoading ? "Loader" : "Save"}
                iconPosition="left"
                iconSize={16}
                className="sm:order-2"
              >
                {isLoading ? 'Updating...' : 'Update Room'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditRoomModal;
