import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import Input from '../../../components/ui/Input';

const ReportBuilder = ({ onGenerateReport, onSaveTemplate }) => {
  const [reportConfig, setReportConfig] = useState({
    type: '',
    dateRange: 'last_30_days',
    startDate: '',
    endDate: '',
    department: '',
    year: '',
    hostelBlock: ''
    // feeStatus field removed
  });

  const reportTypes = [
    { value: 'occupancy', label: 'Occupancy Report' },
    { value: 'financial', label: 'Financial Report' },
    { value: 'demographics', label: 'Student Demographics' },
    { value: 'utilization', label: 'Room Utilization' },
    { value: 'maintenance', label: 'Maintenance Report' }
  ];

  const dateRangeOptions = [
    { value: 'last_7_days', label: 'Last 7 Days' },
    { value: 'last_30_days', label: 'Last 30 Days' },
    { value: 'last_3_months', label: 'Last 3 Months' },
    { value: 'last_6_months', label: 'Last 6 Months' },
    { value: 'last_year', label: 'Last Year' },
    { value: 'custom', label: 'Custom Range' }
  ];

  const departmentOptions = [
    { value: '', label: 'All Departments' },
    { value: 'computer_science', label: 'Computer Science' },
    { value: 'electrical', label: 'Electrical Engineering' },
    { value: 'mechanical', label: 'Mechanical Engineering' },
    { value: 'civil', label: 'Civil Engineering' },
    { value: 'business', label: 'Business Administration' }
  ];

  const yearOptions = [
    { value: '', label: 'All Years' },
    { value: '1', label: 'First Year' },
    { value: '2', label: 'Second Year' },
    { value: '3', label: 'Third Year' },
    { value: '4', label: 'Fourth Year' }
  ];

  const hostelBlockOptions = [
    { value: '', label: 'All Blocks' },
    { value: 'A', label: 'Block A' },
    { value: 'B', label: 'Block B' },
    { value: 'C', label: 'Block C' },
    { value: 'D', label: 'Block D' }
  ];

  // Fee status options removed

  const handleConfigChange = (field, value) => {
    setReportConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleGenerateReport = () => {
    if (!reportConfig.type) {
      alert('Please select a report type');
      return;
    }
    onGenerateReport(reportConfig);
  };

  const handleSaveTemplate = () => {
    if (!reportConfig.type) {
      alert('Please configure the report before saving');
      return;
    }
    const templateName = prompt('Enter template name:');
    if (templateName) {
      onSaveTemplate({ ...reportConfig, templateName });
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center space-x-3 mb-6">
        <Icon name="Settings" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Report Builder</h2>
      </div>

      <div className="space-y-6">
        {/* Report Type */}
        <div>
          <Select
            label="Report Type"
            placeholder="Select report type"
            options={reportTypes}
            value={reportConfig.type}
            onChange={(value) => handleConfigChange('type', value)}
            required
          />
        </div>

        {/* Date Range */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select
            label="Date Range"
            options={dateRangeOptions}
            value={reportConfig.dateRange}
            onChange={(value) => handleConfigChange('dateRange', value)}
          />
          
          {reportConfig.dateRange === 'custom' && (
            <>
              <Input
                label="Start Date"
                type="date"
                value={reportConfig.startDate}
                onChange={(e) => handleConfigChange('startDate', e.target.value)}
              />
              <Input
                label="End Date"
                type="date"
                value={reportConfig.endDate}
                onChange={(e) => handleConfigChange('endDate', e.target.value)}
              />
            </>
          )}
        </div>

        {/* Filters */}
        <div className="border-t border-border pt-6">
          <h3 className="text-sm font-medium text-foreground mb-4">Filters</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Select
              label="Department"
              options={departmentOptions}
              value={reportConfig.department}
              onChange={(value) => handleConfigChange('department', value)}
            />
            
            <Select
              label="Year"
              options={yearOptions}
              value={reportConfig.year}
              onChange={(value) => handleConfigChange('year', value)}
            />
            
            <Select
              label="Hostel Block"
              options={hostelBlockOptions}
              value={reportConfig.hostelBlock}
              onChange={(value) => handleConfigChange('hostelBlock', value)}
            />
            
            {/* Fee Status filter removed */}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-border">
          <Button
            variant="default"
            onClick={handleGenerateReport}
            iconName="BarChart3"
            iconPosition="left"
            className="flex-1 sm:flex-none"
          >
            Generate Report
          </Button>
          
          <Button
            variant="outline"
            onClick={handleSaveTemplate}
            iconName="Save"
            iconPosition="left"
          >
            Save Template
          </Button>
          
          <Button
            variant="ghost"
            onClick={() => setReportConfig({
              type: '',
              dateRange: 'last_30_days',
              startDate: '',
              endDate: '',
              department: '',
              year: '',
              hostelBlock: ''
              // feeStatus field removed
            })}
            iconName="RotateCcw"
            iconPosition="left"
          >
            Reset
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ReportBuilder;