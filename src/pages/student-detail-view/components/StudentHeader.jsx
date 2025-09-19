import React from 'react';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';
import Button from '../../../components/ui/Button';

const StudentHeader = ({ student, onEdit, onPrint, onExportPDF }) => {
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'bg-success text-success-foreground';
      case 'inactive':
        return 'bg-error text-error-foreground';
      case 'suspended':
        return 'bg-warning text-warning-foreground';
      default:
        return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 mb-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        {/* Student Photo and Basic Info */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="relative">
            <div className="w-32 h-32 rounded-lg overflow-hidden border-2 border-border">
              <Image
                src={student.photo}
                alt={`${student.name} profile photo`}
                className="w-full h-full object-cover"
              />
            </div>
            <div className={`absolute -top-2 -right-2 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(student.status)}`}>
              {student.status}
            </div>
          </div>

          <div className="text-center sm:text-left">
            <h1 className="text-2xl font-bold text-foreground mb-2">{student.name}</h1>
            <div className="space-y-2">
              <div className="flex items-center justify-center sm:justify-start gap-2 text-muted-foreground">
                <Icon name="Hash" size={16} />
                <span className="text-sm">Student ID: {student.studentId}</span>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-2 text-muted-foreground">
                <Icon name="GraduationCap" size={16} />
                <span className="text-sm">{student.department || 'Not specified'} - {student.year || 'Not specified'} Year</span>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-2 text-muted-foreground">
                <Icon name="Building" size={16} />
                <span className="text-sm">Room {student.roomNumber || 'Not Assigned'}{student.hostelBlock && student.hostelBlock !== 'Not Assigned' ? ` - ${student.hostelBlock}` : ''}</span>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-2 text-muted-foreground">
                <Icon name="Calendar" size={16} />
                <span className="text-sm">Joined: {student.checkInDate ? new Date(student.checkInDate).toLocaleDateString() : 'Not specified'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-row lg:flex-col gap-2 justify-center lg:justify-start">
          <Button
            variant="default"
            size="sm"
            onClick={onEdit}
            iconName="Edit"
            iconPosition="left"
            iconSize={16}
          >
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onPrint}
            iconName="Printer"
            iconPosition="left"
            iconSize={16}
          >
            Print
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onExportPDF}
            iconName="Download"
            iconPosition="left"
            iconSize={16}
          >
            Export PDF
          </Button>
        </div>
      </div>
    </div>
  );
};

export default StudentHeader;