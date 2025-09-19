import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const QuickReports = ({ onGenerateQuickReport }) => {
  const quickReports = [
    {
      id: 'daily_occupancy',
      title: 'Daily Occupancy',
      description: 'Current room occupancy status',
      icon: 'Home',
      color: 'primary',
      config: {
        type: 'occupancy',
        dateRange: 'today',
        quickReport: true
      }
    },
    {
      id: 'room_availability',
      title: 'Room Availability',
      description: 'Available rooms by hostel block',
      icon: 'DoorOpen',
      color: 'success',
      config: {
        type: 'availability',
        dateRange: 'today',
        quickReport: true
      }
    },
    {
      id: 'new_admissions',
      title: 'New Admissions',
      description: 'Recent student check-ins',
      icon: 'UserPlus',
      color: 'success',
      config: {
        type: 'demographics',
        dateRange: 'last_7_days',
        quickReport: true
      }
    },
    {
      id: 'maintenance_requests',
      title: 'Maintenance Requests',
      description: 'Active maintenance issues',
      icon: 'Wrench',
      color: 'error',
      config: {
        type: 'maintenance',
        status: 'active',
        quickReport: true
      }
    },
    {
      id: 'room_utilization',
      title: 'Room Utilization',
      description: 'Monthly room usage statistics',
      icon: 'BarChart3',
      color: 'accent',
      config: {
        type: 'utilization',
        dateRange: 'last_30_days',
        quickReport: true
      }
    },
    {
      id: 'department_summary',
      title: 'Department Summary',
      description: 'Student distribution by department',
      icon: 'Users',
      color: 'primary',
      config: {
        type: 'demographics',
        groupBy: 'department',
        quickReport: true
      }
    }
  ];

  const colorClasses = {
    primary: 'bg-primary/10 text-primary border-primary/20 hover:bg-primary/20',
    success: 'bg-success/10 text-success border-success/20 hover:bg-success/20',
    warning: 'bg-warning/10 text-warning border-warning/20 hover:bg-warning/20',
    error: 'bg-error/10 text-error border-error/20 hover:bg-error/20',
    accent: 'bg-accent/10 text-accent border-accent/20 hover:bg-accent/20'
  };

  const handleQuickReport = (report) => {
    onGenerateQuickReport(report.config, report.title);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center space-x-3 mb-6">
        <Icon name="Zap" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Quick Reports</h2>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {quickReports.map((report) => (
          <div
            key={report.id}
            className={`p-4 border rounded-lg transition-smooth cursor-pointer ${colorClasses[report.color]}`}
            onClick={() => handleQuickReport(report)}
          >
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <Icon name={report.icon} size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-foreground mb-1">{report.title}</h3>
                <p className="text-sm text-muted-foreground">{report.description}</p>
              </div>
              <Icon name="ChevronRight" size={16} className="text-muted-foreground" />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-border">
        <h3 className="text-sm font-medium text-foreground mb-3">Scheduled Reports</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center space-x-3">
              <Icon name="Calendar" size={16} className="text-muted-foreground" />
              <div>
                <div className="text-sm font-medium text-foreground">Weekly Occupancy Report</div>
                <div className="text-xs text-muted-foreground">Every Monday at 9:00 AM</div>
              </div>
            </div>
            <Button variant="ghost" size="sm" iconName="Settings" iconSize={14}>
              Configure
            </Button>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center space-x-3">
              <Icon name="Calendar" size={16} className="text-muted-foreground" />
              <div>
                <div className="text-sm font-medium text-foreground">Monthly Maintenance Report</div>
                <div className="text-xs text-muted-foreground">First day of each month</div>
              </div>
            </div>
            <Button variant="ghost" size="sm" iconName="Settings" iconSize={14}>
              Configure
            </Button>
          </div>
        </div>
        
        <Button
          variant="outline"
          size="sm"
          className="w-full mt-4"
          iconName="Plus"
          iconPosition="left"
        >
          Add Scheduled Report
        </Button>
      </div>
    </div>
  );
};

export default QuickReports;