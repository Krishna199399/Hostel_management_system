import React, { useState, useEffect } from 'react';
import Select from '../../../components/ui/Select';
import Button from '../../../components/ui/Button';

const FilterPanel = ({ filters, onFilterChange, onApply, onReset }) => {
  const [departments, setDepartments] = useState([]);
  const [roomTypes, setRoomTypes] = useState([]);
  
  // Fetch departments and room types from API
  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (!token) return;
        
        // Fetch departments (courses)
        const deptResponse = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/students/departments`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }).catch(() => ({ ok: false }));
        
        if (deptResponse.ok) {
          const deptData = await deptResponse.json();
          setDepartments(deptData);
        } else {
          // Fallback to default departments if API fails
          setDepartments([
            { value: 'Computer Science', label: 'Computer Science' },
            { value: 'Electrical Engineering', label: 'Electrical Engineering' },
            { value: 'Mechanical Engineering', label: 'Mechanical Engineering' },
            { value: 'Civil Engineering', label: 'Civil Engineering' }
          ]);
        }
        
        // Fetch room types
        const roomResponse = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/students/room-types`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }).catch(() => ({ ok: false }));
        
        if (roomResponse.ok) {
          const roomData = await roomResponse.json();
          setRoomTypes(roomData);
        } else {
          // Fallback to default room types if API fails
          setRoomTypes([
            { value: 'A', label: 'Block A' },
            { value: 'B', label: 'Block B' },
            { value: 'C', label: 'Block C' },
            { value: 'D', label: 'Block D' }
          ]);
        }
      } catch (error) {
        console.error('Error fetching filter options:', error);
      }
    };
    
    fetchFilterOptions();
  }, []);
  return (
    <div className="bg-white p-4 rounded-lg shadow-lg mb-6 animate-in slide-in-from-top">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Department
          </label>
          <Select
            value={filters.department}
            onChange={(value) => onFilterChange('department', value)}
            options={[
              { value: '', label: 'Select an option' },
              ...departments
            ]}
            placeholder="Select an option"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <Select
            value={filters.status}
            onChange={(value) => onFilterChange('status', value)}
            options={[
              { value: '', label: 'Select an option' },
              { value: 'Active', label: 'Active' },
              { value: 'Inactive', label: 'Inactive' }
            ]}
            placeholder="Select an option"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Room Type
          </label>
          <Select
            value={filters.roomType}
            onChange={(value) => onFilterChange('roomType', value)}
            options={[
              { value: '', label: 'Select an option' },
              ...roomTypes
            ]}
            placeholder="Select an option"
          />
        </div>
      </div>

      <div className="flex justify-end mt-4 space-x-2">
        <Button
          variant="outline"
          onClick={onReset}
          className="text-gray-600"
        >
          Reset Filters
        </Button>
        <Button
          onClick={onApply}
          className="bg-primary text-white"
        >
          Apply Filters
        </Button>
      </div>
    </div>
  );
};

export default FilterPanel;
