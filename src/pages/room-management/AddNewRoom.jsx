import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Icon from '../../components/AppIcon';

const AddNewRoom = () => {
  const navigate = useNavigate();
  const { apiRequest } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    room_number: '',
    floor: '',
    room_type: '',
    capacity: '',
    description: '',
    amenities: []
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [amenityInput, setAmenityInput] = useState('');

  // Handle form input changes
  const handleInputChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: null }));
  };

  // Handle select changes
  const handleSelectChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: null }));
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

  const validateForm = () => {
    let newErrors = {};

    // Basic Information
    if (!formData.room_number.trim()) newErrors.room_number = 'Room number is required';
    if (!formData.floor.trim()) newErrors.floor = 'Floor is required';
    if (!formData.room_type.trim()) newErrors.room_type = 'Room type is required';
    if (!formData.capacity.trim()) newErrors.capacity = 'Capacity is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);

    try {
      const submitData = {
        ...formData,
        floor: parseInt(formData.floor),
        capacity: parseInt(formData.capacity),
        current_occupancy: 0, // Initialize new rooms with zero occupancy
        status: 'available' // Set default status
      };

      await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData),
      });

      alert('Room created successfully!');
      navigate('/room-management');
    } catch (error) {
      alert(`Room creation failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Options for dropdowns
  const roomTypeOptions = [
    { value: '', label: 'Select room type' },
    { value: 'single', label: 'Single Room (1 bed)' },
    { value: 'double', label: 'Double Room (2 beds)' },
    { value: 'triple', label: 'Triple Room (3 beds)' },
    { value: 'quad', label: 'Quad Room (4 beds)' }
  ];

  const floorOptions = [
    { value: '', label: 'Select floor' }
  ];
  for (let i = 1; i <= 10; i++) {
    floorOptions.push({ value: i.toString(), label: `Floor ${i}` });
  }

  const capacityOptions = [
    { value: '', label: 'Select capacity' },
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

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Room Management', path: '/room-management' },
    { label: 'Add New Room', path: '/add-new-room' }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Breadcrumb items={breadcrumbItems} />
          
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Add New Room</h1>
              <p className="text-muted-foreground">Create a new room in the hostel management system</p>
            </div>
          </div>

          <div className="bg-card rounded-lg border border-border p-6">
            <form onSubmit={handleSubmit} className="space-y-8">

              {/* Basic Information */}
              <section className="pb-6 border-b border-border">
                <h3 className="text-lg font-semibold mb-4 text-foreground">Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Room Number"
                    name="room_number"
                    type="text"
                    value={formData.room_number}
                    onChange={handleInputChange}
                    placeholder="e.g., 101, A-205"
                    required
                    error={errors.room_number}
                  />
                  <Select
                    label="Floor"
                    name="floor"
                    options={floorOptions}
                    value={formData.floor}
                    onChange={(value) => handleSelectChange('floor', value)}
                    placeholder="Select floor"
                    required
                    error={errors.floor}
                  />
                  <Select
                    label="Room Type"
                    name="room_type"
                    options={roomTypeOptions}
                    value={formData.room_type}
                    onChange={(value) => handleSelectChange('room_type', value)}
                    placeholder="Select room type"
                    required
                    error={errors.room_type}
                  />
                  <Select
                    label="Capacity"
                    name="capacity"
                    options={capacityOptions}
                    value={formData.capacity}
                    onChange={(value) => handleSelectChange('capacity', value)}
                    placeholder="Select capacity"
                    required
                    error={errors.capacity}
                  />
                </div>
                
                <div className="mt-4">
                  <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block text-foreground">
                    Description
                  </label>
                  <textarea
                    name="description"
                    rows={3}
                    value={formData.description}
                    onChange={handleInputChange}
                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                    placeholder="Optional description of the room..."
                  />
                </div>
              </section>

              {/* Amenities */}
              <section className="pb-6 border-b border-border">
                <h3 className="text-lg font-semibold mb-4 text-foreground">Amenities</h3>
                
                {/* Common Amenities */}
                <div className="mb-4">
                  <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-3 block text-foreground">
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
                            ? 'bg-primary/10 text-primary border-primary/30'
                            : 'bg-muted/50 text-muted-foreground border-border hover:bg-muted'
                        }`}
                      >
                        {amenity}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Amenity Input */}
                <div className="mb-4">
                  <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block text-foreground">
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
                      className="flex-1 px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddAmenity(amenityInput)}
                      iconName="Plus"
                      iconSize={14}
                    />
                  </div>
                </div>

                {/* Selected Amenities */}
                {formData.amenities.length > 0 && (
                  <div>
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-3 block text-foreground">
                      Selected Amenities ({formData.amenities.length})
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {formData.amenities.map((amenity) => (
                        <div
                          key={amenity}
                          className="flex items-center gap-1 px-3 py-1.5 bg-primary/10 text-primary border border-primary/30 rounded-full text-sm"
                        >
                          {amenity}
                          <button
                            type="button"
                            onClick={() => handleRemoveAmenity(amenity)}
                            className="hover:bg-primary/20 rounded-full p-0.5 ml-1"
                          >
                            <Icon name="X" size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-4 pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/room-management')}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  iconName={loading ? "Loader2" : "Plus"}
                  iconPosition="left"
                  className={loading ? "animate-spin" : ""}
                >
                  {loading ? 'Creating Room...' : 'Create Room'}
                </Button>
              </div>

            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AddNewRoom;
