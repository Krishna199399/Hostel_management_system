import React from 'react';

import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import Input from '../../../components/ui/Input';

const AdvancedFilters = ({ isOpen, onClose, filters, onFilterChange, onApplyFilters, onClearFilters }) => {
  const departmentOptions = [
    { value: '', label: 'All Departments' },
    { value: 'computer-science', label: 'Computer Science' },
    { value: 'electrical', label: 'Electrical Engineering' },
    { value: 'mechanical', label: 'Mechanical Engineering' },
    { value: 'civil', label: 'Civil Engineering' },
    { value: 'business', label: 'Business Administration' }
  ];

  const yearOptions = [
    { value: '', label: 'All Years' },
    { value: '1', label: '1st Year' },
    { value: '2', label: '2nd Year' },
    { value: '3', label: '3rd Year' },
    { value: '4', label: '4th Year' }
  ];

  const semesterOptions = [
    { value: '', label: 'All Semesters' },
    { value: '1', label: 'Semester 1' },
    { value: '2', label: 'Semester 2' },
    { value: '3', label: 'Semester 3' },
    { value: '4', label: 'Semester 4' },
    { value: '5', label: 'Semester 5' },
    { value: '6', label: 'Semester 6' },
    { value: '7', label: 'Semester 7' },
    { value: '8', label: 'Semester 8' }
  ];

  const hostelBlockOptions = [
    { value: '', label: 'All Hostels' },
    { value: 'A', label: 'Block A' },
    { value: 'B', label: 'Block B' },
    { value: 'C', label: 'Block C' },
    { value: 'D', label: 'Block D' }
  ];

  // Fee status options removed

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-1020 flex">
      <div className="w-full max-w-md bg-card border-r border-border h-full overflow-y-auto">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Advanced Filters</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              iconName="X"
              iconSize={20}
            />
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <Select
              label="Department"
              options={departmentOptions}
              value={filters.department || ''}
              onChange={(value) => onFilterChange('department', value)}
              className="mb-4"
            />
          </div>

          <div>
            <Select
              label="Academic Year"
              options={yearOptions}
              value={filters.year || ''}
              onChange={(value) => onFilterChange('year', value)}
              className="mb-4"
            />
          </div>

          <div>
            <Select
              label="Semester"
              options={semesterOptions}
              value={filters.semester || ''}
              onChange={(value) => onFilterChange('semester', value)}
              className="mb-4"
            />
          </div>

          <div>
            <Select
              label="Hostel Block"
              options={hostelBlockOptions}
              value={filters.hostelBlock || ''}
              onChange={(value) => onFilterChange('hostelBlock', value)}
              className="mb-4"
            />
          </div>

          {/* Fee Status filter removed */}

          <div>
            <Input
              label="Room Number"
              type="text"
              placeholder="e.g., 101, 205"
              value={filters.roomNumber || ''}
              onChange={(e) => onFilterChange('roomNumber', e.target.value)}
              className="mb-4"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Check-in From"
              type="date"
              value={filters.checkInFrom || ''}
              onChange={(e) => onFilterChange('checkInFrom', e.target.value)}
            />
            <Input
              label="Check-in To"
              type="date"
              value={filters.checkInTo || ''}
              onChange={(e) => onFilterChange('checkInTo', e.target.value)}
            />
          </div>

          <div>
            <Input
              label="Guardian Phone"
              type="tel"
              placeholder="Enter guardian phone number"
              value={filters.guardianPhone || ''}
              onChange={(e) => onFilterChange('guardianPhone', e.target.value)}
              className="mb-4"
            />
          </div>
        </div>

        <div className="p-6 border-t border-border bg-muted/30">
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={onClearFilters}
              iconName="RotateCcw"
              iconPosition="left"
              iconSize={16}
              className="flex-1"
            >
              Clear All
            </Button>
            <Button
              variant="default"
              onClick={onApplyFilters}
              iconName="Search"
              iconPosition="left"
              iconSize={16}
              className="flex-1"
            >
              Apply Filters
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1" onClick={onClose} />
    </div>
  );
};

export default AdvancedFilters;