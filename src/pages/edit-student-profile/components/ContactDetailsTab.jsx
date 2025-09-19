import React from 'react';
import Input from '../../../components/ui/Input';
import Icon from '../../../components/AppIcon';

const ContactDetailsTab = ({ 
  formData, 
  onChange, 
  errors, 
  changedFields 
}) => {
  const handleInputChange = (field, value) => {
    onChange(field, value);
  };

  const getFieldClassName = (fieldName) => {
    return changedFields.includes(fieldName) ? 'border-warning bg-warning/5' : '';
  };

  return (
    <div className="space-y-6">
      {/* Personal Contact */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <Icon name="Phone" size={20} className="mr-2" />
          Personal Contact Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Mobile Number"
            type="tel"
            value={formData.mobileNumber}
            onChange={(e) => handleInputChange('mobileNumber', e.target.value)}
            error={errors.mobileNumber}
            required
            placeholder="+1 (555) 123-4567"
            className={getFieldClassName('mobileNumber')}
          />
          <Input
            label="Email Address"
            type="email"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            error={errors.email}
            required
            placeholder="student@university.edu"
            className={getFieldClassName('email')}
          />
          <Input
            label="Alternative Phone"
            type="tel"
            value={formData.alternativePhone}
            onChange={(e) => handleInputChange('alternativePhone', e.target.value)}
            error={errors.alternativePhone}
            placeholder="+1 (555) 987-6543"
            className={getFieldClassName('alternativePhone')}
          />
          <Input
            label="Personal Email"
            type="email"
            value={formData.personalEmail}
            onChange={(e) => handleInputChange('personalEmail', e.target.value)}
            error={errors.personalEmail}
            placeholder="personal@gmail.com"
            className={getFieldClassName('personalEmail')}
          />
        </div>
      </div>

      {/* Home Address */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <Icon name="MapPin" size={20} className="mr-2" />
          Home Address
        </h3>
        <div className="space-y-4">
          <Input
            label="Street Address"
            type="text"
            value={formData.streetAddress}
            onChange={(e) => handleInputChange('streetAddress', e.target.value)}
            error={errors.streetAddress}
            required
            placeholder="123 Main Street, Apt 4B"
            className={getFieldClassName('streetAddress')}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="City"
              type="text"
              value={formData.city}
              onChange={(e) => handleInputChange('city', e.target.value)}
              error={errors.city}
              required
              placeholder="New York"
              className={getFieldClassName('city')}
            />
            <Input
              label="State/Province"
              type="text"
              value={formData.state}
              onChange={(e) => handleInputChange('state', e.target.value)}
              error={errors.state}
              required
              placeholder="NY"
              className={getFieldClassName('state')}
            />
            <Input
              label="ZIP/Postal Code"
              type="text"
              value={formData.zipCode}
              onChange={(e) => handleInputChange('zipCode', e.target.value)}
              error={errors.zipCode}
              required
              placeholder="10001"
              className={getFieldClassName('zipCode')}
            />
          </div>
          <Input
            label="Country"
            type="text"
            value={formData.country}
            onChange={(e) => handleInputChange('country', e.target.value)}
            error={errors.country}
            required
            placeholder="United States"
            className={getFieldClassName('country')}
          />
        </div>
      </div>

      {/* Emergency Contact */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <Icon name="AlertCircle" size={20} className="mr-2" />
          Emergency Contact
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Emergency Contact Name"
            type="text"
            value={formData.emergencyContactName}
            onChange={(e) => handleInputChange('emergencyContactName', e.target.value)}
            error={errors.emergencyContactName}
            required
            placeholder="John Doe"
            className={getFieldClassName('emergencyContactName')}
          />
          <Input
            label="Relationship"
            type="text"
            value={formData.emergencyContactRelationship}
            onChange={(e) => handleInputChange('emergencyContactRelationship', e.target.value)}
            error={errors.emergencyContactRelationship}
            required
            placeholder="Father, Mother, Sibling, etc."
            className={getFieldClassName('emergencyContactRelationship')}
          />
          <Input
            label="Emergency Contact Phone"
            type="tel"
            value={formData.emergencyContactPhone}
            onChange={(e) => handleInputChange('emergencyContactPhone', e.target.value)}
            error={errors.emergencyContactPhone}
            required
            placeholder="+1 (555) 123-4567"
            className={getFieldClassName('emergencyContactPhone')}
          />
          <Input
            label="Emergency Contact Email"
            type="email"
            value={formData.emergencyContactEmail}
            onChange={(e) => handleInputChange('emergencyContactEmail', e.target.value)}
            error={errors.emergencyContactEmail}
            placeholder="emergency@email.com"
            className={getFieldClassName('emergencyContactEmail')}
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

export default ContactDetailsTab;