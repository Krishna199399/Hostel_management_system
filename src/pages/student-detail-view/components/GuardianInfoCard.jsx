import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const GuardianInfoCard = ({ student }) => {
  const handleCall = (phone) => {
    window.open(`tel:${phone}`, '_self');
  };

  const handleEmail = (email) => {
    window.open(`mailto:${email}`, '_self');
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon name="Users" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Guardian Information</h2>
      </div>
      
      <div className="space-y-4">
        {/* Primary Guardian */}
        <div className="border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Icon name="User" size={16} className="text-primary" />
            <h3 className="text-sm font-medium text-foreground">Primary Guardian</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <div className="text-sm font-medium text-muted-foreground">Name</div>
                <div className="text-sm text-foreground mt-1">{student.guardianName || 'Not specified'}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground">Relationship</div>
                <div className="text-sm text-foreground mt-1">{student.guardianRelation || 'Not specified'}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground">Occupation</div>
                <div className="text-sm text-foreground mt-1">{student.guardianOccupation || 'Not specified'}</div>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Phone</div>
                  <div className="text-sm text-foreground mt-1">{student.guardianPhone || 'Not specified'}</div>
                </div>
                {student.guardianPhone && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCall(student.guardianPhone)}
                    iconName="Phone"
                    iconSize={14}
                  >
                    Call
                  </Button>
                )}
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Email</div>
                  <div className="text-sm text-foreground mt-1">{student.guardianEmail || 'Not specified'}</div>
                </div>
                {student.guardianEmail && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEmail(student.guardianEmail)}
                    iconName="Mail"
                    iconSize={14}
                  >
                    Email
                  </Button>
                )}
              </div>
              
              <div>
                <div className="text-sm font-medium text-muted-foreground">Address</div>
                <div className="text-sm text-foreground mt-1">{student.guardianAddress || 'Not specified'}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Icon name="AlertTriangle" size={16} className="text-warning" />
            <h3 className="text-sm font-medium text-foreground">Emergency Contact</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <div className="text-sm font-medium text-muted-foreground">Name</div>
                <div className="text-sm text-foreground mt-1">{student.emergencyContactName || 'Not specified'}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground">Relationship</div>
                <div className="text-sm text-foreground mt-1">{student.emergencyContactRelation || 'Not specified'}</div>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Phone</div>
                  <div className="text-sm text-foreground mt-1">{student.emergencyContactPhone || 'Not specified'}</div>
                </div>
                {student.emergencyContactPhone && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCall(student.emergencyContactPhone)}
                    iconName="Phone"
                    iconSize={14}
                  >
                    Call
                  </Button>
                )}
              </div>
              
              <div>
                <div className="text-sm font-medium text-muted-foreground">Address</div>
                <div className="text-sm text-foreground mt-1">{student.emergencyContactAddress || 'Not specified'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuardianInfoCard;