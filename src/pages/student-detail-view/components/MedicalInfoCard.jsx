import React from 'react';
import Icon from '../../../components/AppIcon';

const MedicalInfoCard = ({ student }) => {
  const medicalConditions = student.medicalConditions || [];
  const allergies = student.allergies || [];
  const medications = student.medications || [];

  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'high':
        return 'text-error';
      case 'medium':
        return 'text-warning';
      case 'low':
        return 'text-success';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon name="Heart" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Medical Information</h2>
      </div>
      
      <div className="space-y-4">
        {/* Basic Medical Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <Icon name="Droplet" size={16} className="text-muted-foreground mt-1" />
            <div>
              <div className="text-sm font-medium text-muted-foreground">Blood Group</div>
              <div className="text-sm text-foreground mt-1">{student.bloodGroup || 'Not specified'}</div>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <Icon name="Phone" size={16} className="text-muted-foreground mt-1" />
            <div>
              <div className="text-sm font-medium text-muted-foreground">Emergency Contact</div>
              <div className="text-sm text-foreground mt-1">{student.emergencyContactPhone || 'Not specified'}</div>
            </div>
          </div>
        </div>

        {/* Medical Conditions */}
        {medicalConditions.length > 0 && (
          <div className="border border-border rounded-lg p-4">
            <h3 className="text-sm font-medium text-foreground mb-3">Medical Conditions</h3>
            <div className="space-y-2">
              {medicalConditions.map((condition, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Icon name="AlertCircle" size={16} className={getSeverityColor(condition.severity)} />
                    <div>
                      <div className="text-sm text-foreground">{condition.name}</div>
                      <div className="text-xs text-muted-foreground">{condition.description}</div>
                    </div>
                  </div>
                  <div className={`text-xs font-medium ${getSeverityColor(condition.severity)}`}>
                    {condition.severity}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Allergies */}
        {allergies.length > 0 && (
          <div className="border border-border rounded-lg p-4">
            <h3 className="text-sm font-medium text-foreground mb-3">Allergies</h3>
            <div className="space-y-2">
              {allergies.map((allergy, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Icon name="Shield" size={16} className="text-warning" />
                    <div>
                      <div className="text-sm text-foreground">{allergy.name}</div>
                      <div className="text-xs text-muted-foreground">{allergy.reaction}</div>
                    </div>
                  </div>
                  <div className={`text-xs font-medium ${getSeverityColor(allergy.severity)}`}>
                    {allergy.severity}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Current Medications */}
        {medications.length > 0 && (
          <div className="border border-border rounded-lg p-4">
            <h3 className="text-sm font-medium text-foreground mb-3">Current Medications</h3>
            <div className="space-y-2">
              {medications.map((medication, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Icon name="Pill" size={16} className="text-accent" />
                    <div>
                      <div className="text-sm text-foreground">{medication.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {medication.dosage} - {medication.frequency}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Since {new Date(medication.startDate).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No Medical Information */}
        {medicalConditions.length === 0 && allergies.length === 0 && medications.length === 0 && (
          <div className="text-center py-8">
            <Icon name="Heart" size={48} className="text-muted-foreground mx-auto mb-3" />
            <div className="text-sm text-muted-foreground">No medical conditions, allergies, or medications recorded</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicalInfoCard;