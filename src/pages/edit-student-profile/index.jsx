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

const EditStudentProfile = () => {
  const navigate = useNavigate();
  const { studentId } = useParams();
  const { apiRequest } = useAuth();
  
  // State management
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [formData, setFormData] = useState({
    student_id: '',
    name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    gender: '',
    address: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    course: '',
    year_of_study: '',
    room: '',
    status: 'active',
    profile_image: '',
    notes: ''
  });
  
  // Form validation errors
  const [errors, setErrors] = useState({});

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Students', path: '/students' },
    { label: formData.name || 'Student' },
    { label: 'Edit' }
  ];

  // Validation function
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.student_id.trim()) newErrors.student_id = 'Student ID is required';
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.gender) newErrors.gender = 'Gender is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Load student data
  useEffect(() => {
    const loadStudentData = async () => {
      try {
        setIsLoading(true);
        setError('');
        
        // Fetch student data
        const studentResponse = await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/students/${studentId}`);
        
        if (studentResponse && studentResponse._id) {
          // Format date for input field
          const formattedData = {
            ...studentResponse,
            date_of_birth: studentResponse.date_of_birth 
              ? new Date(studentResponse.date_of_birth).toISOString().split('T')[0] 
              : '',
            room: studentResponse.room || '',
            year_of_study: studentResponse.year_of_study || ''
          };
          setFormData(formattedData);
        } else {
          throw new Error('Student not found');
        }
        
        // Fetch available rooms
        try {
          const roomsResponse = await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/rooms`);
          if (roomsResponse && roomsResponse.data && roomsResponse.data.rooms) {
            setRooms(roomsResponse.data.rooms);
          }
        } catch (roomError) {
          console.warn('Could not load rooms:', roomError);
          // Don't fail the whole page if rooms can't be loaded
        }
        
      } catch (error) {
        console.error('Error loading student data:', error);
        setError('Failed to load student data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    
    if (studentId) {
      loadStudentData();
    }
  }, [studentId, apiRequest]);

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
      
      // Prepare data for API
      const updateData = { ...formData };
      
      // Remove empty fields to avoid validation issues
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === '' || updateData[key] === null) {
          delete updateData[key];
        }
      });
      
      const response = await apiRequest(
        `${import.meta.env.VITE_API_URL || ''}/api/students/${studentId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(updateData)
        }
      );
      
      if (response) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/students');
        }, 2000);
      }
      
    } catch (error) {
      console.error('Error updating student:', error);
      setError(error.message || 'Failed to update student. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    if (window.confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
      navigate('/students');
    }
  };

  // Options for select fields
  const genderOptions = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' }
  ];
  
  const statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'graduated', label: 'Graduated' },
    { value: 'suspended', label: 'Suspended' }
  ];
  
  const yearOptions = [
    { value: '1', label: 'Year 1' },
    { value: '2', label: 'Year 2' },
    { value: '3', label: 'Year 3' },
    { value: '4', label: 'Year 4' },
    { value: '5', label: 'Year 5' },
    { value: '6', label: 'Year 6' }
  ];
  
  const roomOptions = rooms.map(room => ({
    value: room._id,
    label: `${room.room_number} (${room.room_type}) - ${room.current_occupancy}/${room.capacity}`,
    disabled: room.current_occupancy >= room.capacity && room._id !== formData.room
  }));

  if (isLoading) {
    return <LoadingOverlay isVisible={true} message="Loading student profile..." />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        <div className="p-6 max-w-4xl mx-auto">
          <Breadcrumb items={breadcrumbItems} />
          
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Icon name="User" size={24} className="text-primary" />
              <h1 className="text-3xl font-bold text-foreground">Edit Student Profile</h1>
            </div>
            <p className="text-muted-foreground">Update student information and manage their hostel assignment</p>
          </div>
          
          {/* Success Message */}
          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2">
                <Icon name="CheckCircle" size={20} className="text-green-600" />
                <span className="text-green-800 font-medium">Student updated successfully! Redirecting...</span>
              </div>
            </div>
          )}
          
          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2">
                <Icon name="AlertCircle" size={20} className="text-red-600" />
                <span className="text-red-800">{error}</span>
              </div>
            </div>
          )}
          
          {/* Form */}
          <form onSubmit={handleSubmit} className="bg-card border border-border rounded-lg p-6">
            {/* Basic Information */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <Icon name="User" size={20} />
                Basic Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Student ID"
                  required
                  value={formData.student_id}
                  onChange={(e) => handleChange('student_id', e.target.value)}
                  error={errors.student_id}
                  placeholder="Enter student ID"
                />
                
                <Input
                  label="Full Name"
                  required
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  error={errors.name}
                  placeholder="Enter full name"
                />
                
                <Input
                  label="Email Address"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  error={errors.email}
                  placeholder="Enter email address"
                />
                
                <Input
                  label="Phone Number"
                  required
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  error={errors.phone}
                  placeholder="Enter phone number"
                />
                
                <Input
                  label="Date of Birth"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) => handleChange('date_of_birth', e.target.value)}
                />
                
                <Select
                  label="Gender"
                  required
                  options={genderOptions}
                  value={formData.gender}
                  onChange={(value) => handleChange('gender', value)}
                  error={errors.gender}
                  placeholder="Select gender"
                />
              </div>
            </div>
            
            {/* Contact Information */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <Icon name="MapPin" size={20} />
                Contact & Emergency Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <Input
                    label="Address"
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    placeholder="Enter residential address"
                  />
                </div>
                
                <Input
                  label="Emergency Contact Name"
                  value={formData.emergency_contact_name}
                  onChange={(e) => handleChange('emergency_contact_name', e.target.value)}
                  placeholder="Enter emergency contact name"
                />
                
                <Input
                  label="Emergency Contact Phone"
                  value={formData.emergency_contact_phone}
                  onChange={(e) => handleChange('emergency_contact_phone', e.target.value)}
                  placeholder="Enter emergency contact phone"
                />
              </div>
            </div>
            
            {/* Academic Information */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <Icon name="GraduationCap" size={20} />
                Academic Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Course/Program"
                  value={formData.course}
                  onChange={(e) => handleChange('course', e.target.value)}
                  placeholder="Enter course or program"
                />
                
                <Select
                  label="Year of Study"
                  options={yearOptions}
                  value={formData.year_of_study}
                  onChange={(value) => handleChange('year_of_study', value)}
                  placeholder="Select year of study"
                />
              </div>
            </div>
            
            {/* Hostel Information */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <Icon name="Home" size={20} />
                Hostel Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Select
                  label="Room Assignment"
                  options={roomOptions}
                  value={formData.room}
                  onChange={(value) => handleChange('room', value)}
                  placeholder="Select room (optional)"
                  searchable
                  clearable
                />
                
                <Select
                  label="Status"
                  options={statusOptions}
                  value={formData.status}
                  onChange={(value) => handleChange('status', value)}
                  placeholder="Select status"
                />
              </div>
            </div>
            
            {/* Additional Notes */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <Icon name="FileText" size={20} />
                Additional Information
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Notes</label>
                  <textarea
                    className="w-full min-h-[100px] px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    value={formData.notes}
                    onChange={(e) => handleChange('notes', e.target.value)}
                    placeholder="Enter any additional notes or comments..."
                    rows={4}
                  />
                </div>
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
                {isSaving ? 'Updating...' : 'Update Student'}
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default EditStudentProfile;
