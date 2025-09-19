import React, { useState } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Icon from '../../../components/AppIcon';

const AddRoomModal = ({ isOpen, onClose, onRoomAdded }) => {
  const { apiRequest } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    room_number: '',
    floor: '',
    room_type: '',
    capacity: '',
    description: '',
    amenities: []
  });
  const [amenityInput, setAmenityInput] = useState('');

  const roomTypeOptions = [
    { value: '', label: 'Select Room Type' },
    { value: 'single', label: 'Single Room (1 bed)' },
    { value: 'double', label: 'Double Room (2 beds)' },
    { value: 'triple', label: 'Triple Room (3 beds)' },
    { value: 'quad', label: 'Quad Room (4 beds)' }
  ];

  const floorOptions = [];
  for (let i = 1; i <= 10; i++) {
    floorOptions.push({ value: i.toString(), label: `Floor ${i}` });
  }

  const capacityOptions = [
    { value: '', label: 'Select Capacity' },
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
      await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/rooms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          floor: parseInt(formData.floor),
          capacity: parseInt(formData.capacity),
          current_occupancy: 0, // Initialize new rooms with zero occupancy
          status: 'available' // Set default status
        })
      });

      // Reset form
      setFormData({
        room_number: '',
        floor: '',
        room_type: '',
        capacity: '',
        description: '',
        amenities: []
      });

      onRoomAdded();
    } catch (error) {
      console.error('Error creating room:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Add New Room</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            iconName="X"
            iconSize={16}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          />
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm dark:bg-red-900/20 dark:border-red-800 dark:text-red-300">
              {error}
            </div>
          )}

          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">Basic Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Room Number"
                placeholder="e.g., 101, A-205"
                value={formData.room_number}
                onChange={(e) => handleInputChange('room_number', e.target.value)}
                required
              />
              
              <Select
                label="Floor"
                options={[{ value: '', label: 'Select Floor' }, ...floorOptions]}
                value={formData.floor}
                onChange={(value) => handleInputChange('floor', value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description
              </label>
              <textarea
                placeholder="Optional description of the room..."
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors resize-none"
                rows={3}
              />
            </div>
          </div>

          {/* Amenities */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">Amenities</h3>
            
            {/* Quick Add Amenities */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Common Amenities
              </label>
              <div className="flex flex-wrap gap-2">
                {commonAmenities.map((amenity) => (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => handleAddAmenity(amenity)}
                    disabled={formData.amenities.includes(amenity)}
                    className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                      formData.amenities.includes(amenity)
                        ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800'
                        : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600'
                    }`}
                  >
                    {amenity}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Amenity Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Add Custom Amenity
              </label>
              <div className="flex gap-2">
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
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddAmenity(amenityInput)}
                  iconName="Plus"
                  iconSize={14}
                  className="border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                />
              </div>
            </div>

            {/* Selected Amenities */}
            {formData.amenities.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Selected Amenities ({formData.amenities.length})
                </label>
                <div className="flex flex-wrap gap-2">
                  {formData.amenities.map((amenity) => (
                    <div
                      key={amenity}
                      className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-sm dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800"
                    >
                      {amenity}
                      <button
                        type="button"
                        onClick={() => handleRemoveAmenity(amenity)}
                        className="hover:bg-blue-100 dark:hover:bg-blue-800/50 rounded-full p-0.5 ml-1"
                      >
                        <Icon name="X" size={12} className="text-blue-600 dark:text-blue-400" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="px-6 py-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="default"
              disabled={isLoading}
              iconName={isLoading ? "Loader2" : "Plus"}
              iconPosition="left"
              iconSize={16}
              className={`px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white dark:bg-blue-500 dark:hover:bg-blue-600 ${isLoading ? 'animate-spin' : ''}`}
            >
              {isLoading ? 'Creating Room...' : 'Create Room'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddRoomModal;
