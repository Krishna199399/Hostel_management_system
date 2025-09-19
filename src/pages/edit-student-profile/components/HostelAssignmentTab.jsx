import React, { useState } from 'react';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const HostelAssignmentTab = ({ 
  formData, 
  onChange, 
  errors, 
  changedFields 
}) => {
  const [availabilityCheck, setAvailabilityCheck] = useState(null);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);

  const hostelBlockOptions = [
    { value: 'A', label: 'Block A - Boys Hostel' },
    { value: 'B', label: 'Block B - Boys Hostel' },
    { value: 'C', label: 'Block C - Girls Hostel' },
    { value: 'D', label: 'Block D - Girls Hostel' },
    { value: 'E', label: 'Block E - Mixed Hostel' }
  ];

  // Fee status options removed

  const handleInputChange = (field, value) => {
    onChange(field, value);
    
    // Reset availability check when room/bed changes
    if (field === 'roomNumber' || field === 'bedNumber' || field === 'hostelBlock') {
      setAvailabilityCheck(null);
    }
  };

  const checkAvailability = async () => {
    if (!formData.hostelBlock || !formData.roomNumber || !formData.bedNumber) {
      return;
    }

    setIsCheckingAvailability(true);
    
    // Simulate API call
    setTimeout(() => {
      const isAvailable = Math.random() > 0.3; // 70% chance of availability
      const hasConflict = Math.random() > 0.8; // 20% chance of conflict
      
      setAvailabilityCheck({
        available: isAvailable,
        conflict: hasConflict && !isAvailable,
        message: isAvailable 
          ? 'Room and bed are available for assignment'
          : hasConflict 
            ? 'This bed is currently occupied by another student' :'This room/bed combination is not available'
      });
      setIsCheckingAvailability(false);
    }, 1500);
  };

  const getFieldClassName = (fieldName) => {
    return changedFields.includes(fieldName) ? 'border-warning bg-warning/5' : '';
  };

  return (
    <div className="space-y-6">
      {/* Current Assignment */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <Icon name="Building" size={20} className="mr-2" />
          Hostel Assignment
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select
            label="Hostel Block"
            options={hostelBlockOptions}
            value={formData.hostelBlock}
            onChange={(value) => handleInputChange('hostelBlock', value)}
            error={errors.hostelBlock}
            required
            className={getFieldClassName('hostelBlock')}
          />
          <Input
            label="Room Number"
            type="text"
            value={formData.roomNumber}
            onChange={(e) => handleInputChange('roomNumber', e.target.value)}
            error={errors.roomNumber}
            required
            placeholder="101"
            className={getFieldClassName('roomNumber')}
          />
          <Input
            label="Bed Number"
            type="text"
            value={formData.bedNumber}
            onChange={(e) => handleInputChange('bedNumber', e.target.value)}
            error={errors.bedNumber}
            required
            placeholder="A"
            className={getFieldClassName('bedNumber')}
          />
        </div>

        {/* Availability Check */}
        <div className="mt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={checkAvailability}
            loading={isCheckingAvailability}
            disabled={!formData.hostelBlock || !formData.roomNumber || !formData.bedNumber}
            iconName="Search"
            iconPosition="left"
          >
            Check Availability
          </Button>
          
          {availabilityCheck && (
            <div className={`mt-3 p-3 rounded-lg border ${
              availabilityCheck.available 
                ? 'bg-success/10 border-success/20 text-success' 
                : availabilityCheck.conflict
                  ? 'bg-error/10 border-error/20 text-error' :'bg-warning/10 border-warning/20 text-warning'
            }`}>
              <div className="flex items-center">
                <Icon 
                  name={availabilityCheck.available ? "CheckCircle" : availabilityCheck.conflict ? "XCircle" : "AlertCircle"} 
                  size={16} 
                  className="mr-2" 
                />
                <span className="text-sm font-medium">{availabilityCheck.message}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Check-in/Check-out Dates */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <Icon name="Calendar" size={20} className="mr-2" />
          Stay Duration
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Check-in Date"
            type="date"
            value={formData.checkInDate}
            onChange={(e) => handleInputChange('checkInDate', e.target.value)}
            error={errors.checkInDate}
            required
            className={getFieldClassName('checkInDate')}
          />
          <Input
            label="Check-out Date"
            type="date"
            value={formData.checkOutDate}
            onChange={(e) => handleInputChange('checkOutDate', e.target.value)}
            error={errors.checkOutDate}
            description="Leave empty if ongoing"
            className={getFieldClassName('checkOutDate')}
          />
        </div>
      </div>

      {/* Fee Information */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <Icon name="DollarSign" size={20} className="mr-2" />
          Fee Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Fee Status"
            options={[
              { value: 'paid', label: 'Paid' },
              { value: 'overdue', label: 'Overdue' },
              { value: 'partial', label: 'Partially Paid' }
            ]}
            value={formData.feeStatus}
            onChange={(value) => handleInputChange('feeStatus', value)}
            error={errors.feeStatus}
            required
            className={getFieldClassName('feeStatus')}
          />
          <Input
            label="Monthly Fee"
            type="number"
            value={formData.monthlyFee}
            onChange={(e) => handleInputChange('monthlyFee', e.target.value)}
            error={errors.monthlyFee}
            required
            placeholder="500"
            min="0"
            step="10"
            description="Monthly hostel fee in USD"
            className={getFieldClassName('monthlyFee')}
          />
          <Input
            label="Security Deposit"
            type="number"
            value={formData.securityDeposit}
            onChange={(e) => handleInputChange('securityDeposit', e.target.value)}
            error={errors.securityDeposit}
            placeholder="1000"
            min="0"
            step="50"
            description="One-time security deposit"
            className={getFieldClassName('securityDeposit')}
          />
          <Input
            label="Last Payment Date"
            type="date"
            value={formData.lastPaymentDate}
            onChange={(e) => handleInputChange('lastPaymentDate', e.target.value)}
            error={errors.lastPaymentDate}
            className={getFieldClassName('lastPaymentDate')}
          />
        </div>
      </div>

      {/* Special Requirements */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <Icon name="Settings" size={20} className="mr-2" />
          Special Requirements
        </h3>
        <Input
          label="Special Accommodation Needs"
          type="text"
          value={formData.specialRequirements}
          onChange={(e) => handleInputChange('specialRequirements', e.target.value)}
          error={errors.specialRequirements}
          placeholder="Ground floor access, wheelchair accessible, etc."
          description="Any special accommodation requirements"
          className={getFieldClassName('specialRequirements')}
        />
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

export default HostelAssignmentTab;