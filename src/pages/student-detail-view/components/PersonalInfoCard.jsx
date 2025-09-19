import React from 'react';
import Icon from '../../../components/AppIcon';

const PersonalInfoCard = ({ student }) => {
  // Helper function to format date safely
  const formatDate = (date) => {
    if (!date) return 'Not specified';
    try {
      return new Date(date).toLocaleDateString();
    } catch (error) {
      return 'Invalid date';
    }
  };

  const personalFields = [
    { label: 'Full Name', value: student?.name || 'Not specified', icon: 'User' },
    { label: 'Student ID', value: student?.studentId || student?.student_id || 'Not specified', icon: 'Hash' },
    { label: 'Roll Number', value: student?.rollNumber || student?.roll_number || 'Not specified', icon: 'FileText' },
    { label: 'Date of Birth', value: formatDate(student?.dateOfBirth || student?.date_of_birth), icon: 'Calendar' },
    { label: 'Gender', value: student?.gender || 'Not specified', icon: 'Users' },
    { label: 'Blood Group', value: student?.bloodGroup || student?.blood_group || 'Not specified', icon: 'Heart' },
    { label: 'Nationality', value: student?.nationality || 'Not specified', icon: 'Globe' },
    { label: 'Religion', value: student?.religion || 'Not specified', icon: 'Book' }
  ];

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon name="User" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Personal Information</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {personalFields.map((field, index) => (
          <div key={index} className="flex items-start gap-3">
            <Icon name={field.icon} size={16} className="text-muted-foreground mt-1" />
            <div className="flex-1">
              <div className="text-sm font-medium text-muted-foreground">{field.label}</div>
              <div className="text-sm text-foreground mt-1">{field.value || 'Not specified'}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PersonalInfoCard;