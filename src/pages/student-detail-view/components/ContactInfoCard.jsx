import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ContactInfoCard = ({ student }) => {
  const handleCall = (phone) => {
    window.open(`tel:${phone}`, '_self');
  };

  const handleEmail = (email) => {
    window.open(`mailto:${email}`, '_self');
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon name="Phone" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Contact Information</h2>
      </div>
      
      <div className="space-y-4">
        {/* Primary Contact */}
        <div className="border border-border rounded-lg p-4">
          <h3 className="text-sm font-medium text-foreground mb-3">Primary Contact</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Icon name="Phone" size={16} className="text-muted-foreground" />
                <div>
                  <div className="text-sm text-foreground">{student.phone}</div>
                  <div className="text-xs text-muted-foreground">Mobile</div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleCall(student.phone)}
                iconName="Phone"
                iconSize={14}
              >
                Call
              </Button>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Icon name="Mail" size={16} className="text-muted-foreground" />
                <div>
                  <div className="text-sm text-foreground">{student.email}</div>
                  <div className="text-xs text-muted-foreground">Personal Email</div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleEmail(student.email)}
                iconName="Mail"
                iconSize={14}
              >
                Email
              </Button>
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="border border-border rounded-lg p-4">
          <h3 className="text-sm font-medium text-foreground mb-3">Address</h3>
            <div className="flex items-start gap-3">
              <Icon name="MapPin" size={16} className="text-muted-foreground mt-1" />
              <div>
                <div className="text-sm text-foreground">{student.address || 'Not specified'}</div>
                {(student.city || student.state || student.pincode) && (
                  <div className="text-xs text-muted-foreground mt-1">
                    {[student.city, student.state, student.pincode].filter(Boolean).join(', ')}
                  </div>
                )}
              </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ContactInfoCard;