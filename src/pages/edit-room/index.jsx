import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Icon from '../../components/AppIcon';
import DebugInfo from './DebugInfo';

const EditRoom = () => {
  const navigate = useNavigate();
  const { roomId } = useParams();
  const { apiRequest } = useAuth();
  
  // State management
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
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
  const [debugResponse, setDebugResponse] = useState(null);
  
  // Form validation errors
  const [errors, setErrors] = useState({});

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Rooms', path: '/room-management' },
    { label: formData.room_number || 'Room' },
    { label: 'Edit' }
  ];

  // Options for form fields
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

  // Validation function
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.room_number.trim()) newErrors.room_number = 'Room number is required';
    if (!formData.floor) newErrors.floor = 'Floor is required';
    if (!formData.room_type) newErrors.room_type = 'Room type is required';
    if (!formData.capacity) newErrors.capacity = 'Capacity is required';
    if (!formData.status) newErrors.status = 'Status is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Load room data
  useEffect(() => {
    const loadRoomData = async () => {
      try {
        setIsLoading(true);
        setError('');
        
        console.log('Loading room data for ID:', roomId);
        const response = await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/rooms/${roomId}`);
        console.log('Room API response:', response);
        setDebugResponse(response);
        
        // Handle different response formats
        let roomData = response;
        if (response && response.data && response.data.room) {
          roomData = response.data.room;
        } else if (response && response.data && !response._id) {
          roomData = response.data;
        }
        
        if (roomData && (roomData._id || roomData.id)) {
          console.log('Setting room data:', roomData);
          setFormData({
            room_number: roomData.room_number || '',
            floor: roomData.floor?.toString() || '',
            room_type: roomData.room_type || '',
            capacity: roomData.capacity?.toString() || '',
            description: roomData.description || '',
            status: roomData.status || '',
            amenities: roomData.amenities || []
          });
        } else {
          console.error('Invalid room data format:', roomData);
          throw new Error('Room not found or invalid data format');
        }
        
      } catch (error) {
        console.error('Error loading room data:', error);
        if (error.message && error.message.includes('404')) {
          setError('Room not found. It may have been deleted or the ID is incorrect.');
        } else if (error.message && error.message.includes('403')) {
          setError('You do not have permission to access this room.');
        } else {
          setError(`Failed to load room data: ${error.message || 'Please try again.'}`);
        }
      } finally {
        setIsLoading(false);
      }
    };
    
    if (roomId) {
      loadRoomData();
    } else {
      setError('No room ID provided');
      setIsLoading(false);
    }
  }, [roomId, apiRequest]);

  // Handle form input changes
  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear specific field error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  // Handle amenity management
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

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      setIsSaving(true);
      setError('');
      setSuccess(false);
      
      const response = await apiRequest(
        `${import.meta.env.VITE_API_URL || ''}/api/rooms/${roomId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...formData,
            floor: parseInt(formData.floor),
            capacity: parseInt(formData.capacity)
          })
        }
      );
      
      if (response) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/room-management');
        }, 2000);
      }
      
    } catch (error) {
      console.error('Error updating room:', error);
      setError(error.message || 'Failed to update room. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    if (window.confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
      navigate('/room-management');
    }
  };

  if (isLoading) {
    return <LoadingOverlay isVisible={true} message="Loading room data..." />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        <div className="p-6 max-w-5xl mx-auto">
          <Breadcrumb items={breadcrumbItems} />
          
          {/* Debug Information - Remove in production */}
          <DebugInfo 
            roomId={roomId} 
            error={error} 
            responseData={debugResponse} 
            isVisible={false} 
          />
          
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Icon name="Home" size={24} className="text-primary" />
              <h1 className="text-3xl font-bold text-foreground">Edit Room {formData.room_number}</h1>
            </div>
            <p className="text-muted-foreground">Update room information and manage amenities</p>
          </div>
          
          {/* Success Message */}
          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2">
                <Icon name="CheckCircle" size={20} className="text-green-600" />
                <span className="text-green-800 font-medium">Room updated successfully! Redirecting...</span>
              </div>
            </div>
          )}
          
          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon name="AlertCircle" size={20} className="text-red-600" />
                  <span className="text-red-800">{error}</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.location.reload()}
                  iconName="RefreshCw"
                  iconSize={14}
                  className="text-red-600 border-red-200 hover:bg-red-50"
                >
                  Try Again
                </Button>
              </div>
            </div>
          )}
          
          {/* Form */}
          <form onSubmit={handleSubmit} className="bg-card border border-border rounded-lg p-6">
            {/* Basic Information */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <Icon name="Info" size={20} />
                Basic Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Room Number"
                  required
                  value={formData.room_number}
                  onChange={(e) => handleChange('room_number', e.target.value)}
                  error={errors.room_number}
                  placeholder="e.g., 101, A-205"
                />
                
                <Select
                  label="Floor"
                  required
                  options={floorOptions}
                  value={formData.floor}
                  onChange={(value) => handleChange('floor', value)}
                  error={errors.floor}
                  placeholder="Select floor"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                <Select
                  label="Room Type"
                  required
                  options={roomTypeOptions}
                  value={formData.room_type}
                  onChange={(value) => handleChange('room_type', value)}
                  error={errors.room_type}
                  placeholder="Select room type"
                />
                
                <Select
                  label="Capacity"
                  required
                  options={capacityOptions}
                  value={formData.capacity}
                  onChange={(value) => handleChange('capacity', value)}
                  error={errors.capacity}
                  placeholder="Select capacity"
                />

                <Select
                  label="Status"
                  required
                  options={statusOptions}
                  value={formData.status}
                  onChange={(value) => handleChange('status', value)}
                  error={errors.status}
                  placeholder="Select status"
                />
              </div>

              <div className="mt-6">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Description
                </label>
                <textarea
                  className="w-full min-h-[100px] px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder="Optional description of the room..."
                  rows={4}
                />
              </div>
            </div>
            
            {/* Amenities Section */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <Icon name="Star" size={20} />
                Amenities
              </h3>
              
              <div className="space-y-6">
                {/* Quick Add Amenities */}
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
            <div className="flex flex-col sm:flex-row gap-4 sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isSaving}
                iconName="X"
                iconPosition="left"
                className="sm:order-1"
              >
                Cancel
              </Button>
              
              <Button
                type="submit"
                variant="default"
                disabled={isSaving}
                iconName={isSaving ? "Loader" : "Save"}
                iconPosition="left"
                className="sm:order-2"
              >
                {isSaving ? 'Updating...' : 'Update Room'}
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default EditRoom;
