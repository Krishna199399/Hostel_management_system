import React from 'react';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const PersonalInfoTab = ({ 
  formData, 
  onChange, 
  errors, 
  changedFields, 
  onPhotoUpload,
  photoPreview 
}) => {
  const departmentOptions = [
    { value: 'computer-science', label: 'Computer Science' },
    { value: 'electrical', label: 'Electrical Engineering' },
    { value: 'mechanical', label: 'Mechanical Engineering' },
    { value: 'civil', label: 'Civil Engineering' },
    { value: 'business', label: 'Business Administration' },
    { value: 'mathematics', label: 'Mathematics' },
    { value: 'physics', label: 'Physics' },
    { value: 'chemistry', label: 'Chemistry' }
  ];

  const yearOptions = [
    { value: '1', label: '1st Year' },
    { value: '2', label: '2nd Year' },
    { value: '3', label: '3rd Year' },
    { value: '4', label: '4th Year' }
  ];

  const semesterOptions = [
    { value: '1', label: '1st Semester' },
    { value: '2', label: '2nd Semester' },
    { value: '3', label: '3rd Semester' },
    { value: '4', label: '4th Semester' },
    { value: '5', label: '5th Semester' },
    { value: '6', label: '6th Semester' },
    { value: '7', label: '7th Semester' },
    { value: '8', label: '8th Semester' }
  ];

  const bloodGroupOptions = [
    { value: 'A+', label: 'A+' },
    { value: 'A-', label: 'A-' },
    { value: 'B+', label: 'B+' },
    { value: 'B-', label: 'B-' },
    { value: 'AB+', label: 'AB+' },
    { value: 'AB-', label: 'AB-' },
    { value: 'O+', label: 'O+' },
    { value: 'O-', label: 'O-' }
  ];

  const handleInputChange = (field, value) => {
    onChange(field, value);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onPhotoUpload(file);
    }
  };

  const getFieldClassName = (fieldName) => {
    return changedFields.includes(fieldName) ? 'border-warning bg-warning/5' : '';
  };

  return (
    <div className="space-y-6">
      {/* Photo Upload Section */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <Icon name="Camera" size={20} className="mr-2" />
          Student Photo
        </h3>
        <div className="flex items-start space-x-6">
          <div className="flex-shrink-0">
            <div className="w-32 h-32 border-2 border-dashed border-border rounded-lg overflow-hidden bg-muted flex items-center justify-center">
              {photoPreview || formData.photo ? (
                <Image
                  src={photoPreview || formData.photo}
                  alt="Student photo"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center">
                  <Icon name="User" size={32} className="text-muted-foreground mx-auto mb-2" />
                  <span className="text-xs text-muted-foreground">No photo</span>
                </div>
              )}
            </div>
          </div>
          <div className="flex-1">
            <input
              type="file"
              id="photo-upload"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <label htmlFor="photo-upload">
              <Button variant="outline" size="sm" asChild>
                <span className="cursor-pointer">
                  <Icon name="Upload" size={16} className="mr-2" />
                  Upload New Photo
                </span>
              </Button>
            </label>
            <p className="text-xs text-muted-foreground mt-2">
              Supported formats: JPG, PNG, GIF. Max size: 5MB
            </p>
            {changedFields.includes('photo') && (
              <div className="flex items-center mt-2 text-warning">
                <Icon name="AlertCircle" size={14} className="mr-1" />
                <span className="text-xs">Photo changed</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Basic Information */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <Icon name="User" size={20} className="mr-2" />
          Basic Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Full Name"
            type="text"
            value={formData.fullName}
            onChange={(e) => handleInputChange('fullName', e.target.value)}
            error={errors.fullName}
            required
            className={getFieldClassName('fullName')}
          />
          <Input
            label="Roll Number"
            type="text"
            value={formData.rollNumber}
            onChange={(e) => handleInputChange('rollNumber', e.target.value)}
            error={errors.rollNumber}
            required
            className={getFieldClassName('rollNumber')}
          />
          <Input
            label="Date of Birth"
            type="date"
            value={formData.dateOfBirth}
            onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
            error={errors.dateOfBirth}
            required
            className={getFieldClassName('dateOfBirth')}
          />
          <Select
            label="Blood Group"
            options={bloodGroupOptions}
            value={formData.bloodGroup}
            onChange={(value) => handleInputChange('bloodGroup', value)}
            error={errors.bloodGroup}
            className={getFieldClassName('bloodGroup')}
          />
        </div>
      </div>

      {/* Academic Information */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <Icon name="GraduationCap" size={20} className="mr-2" />
          Academic Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select
            label="Department"
            options={departmentOptions}
            value={formData.department}
            onChange={(value) => handleInputChange('department', value)}
            error={errors.department}
            required
            searchable
            className={getFieldClassName('department')}
          />
          <Select
            label="Year"
            options={yearOptions}
            value={formData.year}
            onChange={(value) => handleInputChange('year', value)}
            error={errors.year}
            required
            className={getFieldClassName('year')}
          />
          <Select
            label="Semester"
            options={semesterOptions}
            value={formData.semester}
            onChange={(value) => handleInputChange('semester', value)}
            error={errors.semester}
            required
            className={getFieldClassName('semester')}
          />
        </div>
      </div>

      {/* Medical Information */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <Icon name="Heart" size={20} className="mr-2" />
          Medical Information
        </h3>
        <div className="space-y-4">
          <Input
            label="Medical Conditions"
            type="text"
            value={formData.medicalConditions}
            onChange={(e) => handleInputChange('medicalConditions', e.target.value)}
            placeholder="Enter any medical conditions or allergies"
            description="List any chronic conditions, allergies, or medications"
            className={getFieldClassName('medicalConditions')}
          />
          <Input
            label="Emergency Medical Contact"
            type="text"
            value={formData.emergencyMedicalContact}
            onChange={(e) => handleInputChange('emergencyMedicalContact', e.target.value)}
            placeholder="Doctor's name and contact number"
            className={getFieldClassName('emergencyMedicalContact')}
          />
        </div>
      </div>

      {/* Changed Fields Indicator */}
      {changedFields.length > 0 && (
        <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
          <div className="flex items-center mb-2">
            <Icon name="AlertTriangle" size={16} className="text-warning mr-2" />
            <span className="text-sm font-medium text-warning">Unsaved Changes</span>
          </div>
          <p className="text-xs text-muted-foreground">
            {changedFields.length} field{changedFields.length > 1 ? 's' : ''} modified. 
            Remember to save your changes.
          </p>
        </div>
      )}
    </div>
  );
};

export default PersonalInfoTab;