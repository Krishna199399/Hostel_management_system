import React from 'react';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Icon from '../../../components/AppIcon';

const GuardianInfoTab = ({ 
  formData, 
  onChange, 
  errors, 
  changedFields 
}) => {
  const relationshipOptions = [
    { value: 'father', label: 'Father' },
    { value: 'mother', label: 'Mother' },
    { value: 'guardian', label: 'Legal Guardian' },
    { value: 'uncle', label: 'Uncle' },
    { value: 'aunt', label: 'Aunt' },
    { value: 'grandparent', label: 'Grandparent' },
    { value: 'sibling', label: 'Sibling' },
    { value: 'other', label: 'Other' }
  ];

  const occupationOptions = [
    { value: 'business', label: 'Business Owner' },
    { value: 'government', label: 'Government Employee' },
    { value: 'private', label: 'Private Employee' },
    { value: 'teacher', label: 'Teacher/Professor' },
    { value: 'doctor', label: 'Doctor/Medical Professional' },
    { value: 'engineer', label: 'Engineer' },
    { value: 'lawyer', label: 'Lawyer' },
    { value: 'farmer', label: 'Farmer' },
    { value: 'retired', label: 'Retired' },
    { value: 'homemaker', label: 'Homemaker' },
    { value: 'other', label: 'Other' }
  ];

  const handleInputChange = (field, value) => {
    onChange(field, value);
  };

  const getFieldClassName = (fieldName) => {
    return changedFields.includes(fieldName) ? 'border-warning bg-warning/5' : '';
  };

  return (
    <div className="space-y-6">
      {/* Primary Guardian */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <Icon name="Users" size={20} className="mr-2" />
          Primary Guardian Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Guardian Full Name"
            type="text"
            value={formData.guardianName}
            onChange={(e) => handleInputChange('guardianName', e.target.value)}
            error={errors.guardianName}
            required
            placeholder="John Smith"
            className={getFieldClassName('guardianName')}
          />
          <Select
            label="Relationship"
            options={relationshipOptions}
            value={formData.guardianRelationship}
            onChange={(value) => handleInputChange('guardianRelationship', value)}
            error={errors.guardianRelationship}
            required
            className={getFieldClassName('guardianRelationship')}
          />
          <Input
            label="Guardian Phone"
            type="tel"
            value={formData.guardianPhone}
            onChange={(e) => handleInputChange('guardianPhone', e.target.value)}
            error={errors.guardianPhone}
            required
            placeholder="+1 (555) 123-4567"
            className={getFieldClassName('guardianPhone')}
          />
          <Input
            label="Guardian Email"
            type="email"
            value={formData.guardianEmail}
            onChange={(e) => handleInputChange('guardianEmail', e.target.value)}
            error={errors.guardianEmail}
            placeholder="guardian@email.com"
            className={getFieldClassName('guardianEmail')}
          />
        </div>
      </div>

      {/* Guardian Professional Information */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <Icon name="Briefcase" size={20} className="mr-2" />
          Professional Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Occupation"
            options={occupationOptions}
            value={formData.guardianOccupation}
            onChange={(value) => handleInputChange('guardianOccupation', value)}
            error={errors.guardianOccupation}
            searchable
            className={getFieldClassName('guardianOccupation')}
          />
          <Input
            label="Company/Organization"
            type="text"
            value={formData.guardianCompany}
            onChange={(e) => handleInputChange('guardianCompany', e.target.value)}
            error={errors.guardianCompany}
            placeholder="ABC Corporation"
            className={getFieldClassName('guardianCompany')}
          />
          <Input
            label="Annual Income"
            type="number"
            value={formData.guardianIncome}
            onChange={(e) => handleInputChange('guardianIncome', e.target.value)}
            error={errors.guardianIncome}
            placeholder="50000"
            min="0"
            step="1000"
            description="Annual income in USD"
            className={getFieldClassName('guardianIncome')}
          />
          <Input
            label="Work Phone"
            type="tel"
            value={formData.guardianWorkPhone}
            onChange={(e) => handleInputChange('guardianWorkPhone', e.target.value)}
            error={errors.guardianWorkPhone}
            placeholder="+1 (555) 987-6543"
            className={getFieldClassName('guardianWorkPhone')}
          />
        </div>
      </div>

      {/* Guardian Address */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <Icon name="MapPin" size={20} className="mr-2" />
          Guardian Address
        </h3>
        <div className="space-y-4">
          <Input
            label="Street Address"
            type="text"
            value={formData.guardianAddress}
            onChange={(e) => handleInputChange('guardianAddress', e.target.value)}
            error={errors.guardianAddress}
            required
            placeholder="456 Oak Street, Suite 2A"
            className={getFieldClassName('guardianAddress')}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="City"
              type="text"
              value={formData.guardianCity}
              onChange={(e) => handleInputChange('guardianCity', e.target.value)}
              error={errors.guardianCity}
              required
              placeholder="Boston"
              className={getFieldClassName('guardianCity')}
            />
            <Input
              label="State/Province"
              type="text"
              value={formData.guardianState}
              onChange={(e) => handleInputChange('guardianState', e.target.value)}
              error={errors.guardianState}
              required
              placeholder="MA"
              className={getFieldClassName('guardianState')}
            />
            <Input
              label="ZIP/Postal Code"
              type="text"
              value={formData.guardianZipCode}
              onChange={(e) => handleInputChange('guardianZipCode', e.target.value)}
              error={errors.guardianZipCode}
              required
              placeholder="02101"
              className={getFieldClassName('guardianZipCode')}
            />
          </div>
        </div>
      </div>

      {/* Secondary Guardian */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <Icon name="UserPlus" size={20} className="mr-2" />
          Secondary Guardian (Optional)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Secondary Guardian Name"
            type="text"
            value={formData.secondaryGuardianName}
            onChange={(e) => handleInputChange('secondaryGuardianName', e.target.value)}
            error={errors.secondaryGuardianName}
            placeholder="Jane Smith"
            className={getFieldClassName('secondaryGuardianName')}
          />
          <Select
            label="Relationship"
            options={relationshipOptions}
            value={formData.secondaryGuardianRelationship}
            onChange={(value) => handleInputChange('secondaryGuardianRelationship', value)}
            error={errors.secondaryGuardianRelationship}
            className={getFieldClassName('secondaryGuardianRelationship')}
          />
          <Input
            label="Secondary Guardian Phone"
            type="tel"
            value={formData.secondaryGuardianPhone}
            onChange={(e) => handleInputChange('secondaryGuardianPhone', e.target.value)}
            error={errors.secondaryGuardianPhone}
            placeholder="+1 (555) 456-7890"
            className={getFieldClassName('secondaryGuardianPhone')}
          />
          <Input
            label="Secondary Guardian Email"
            type="email"
            value={formData.secondaryGuardianEmail}
            onChange={(e) => handleInputChange('secondaryGuardianEmail', e.target.value)}
            error={errors.secondaryGuardianEmail}
            placeholder="secondary@email.com"
            className={getFieldClassName('secondaryGuardianEmail')}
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

export default GuardianInfoTab;