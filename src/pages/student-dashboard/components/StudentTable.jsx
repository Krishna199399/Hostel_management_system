import React, { useState, useMemo } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Image from '../../../components/AppImage';

const StudentTable = ({ students, onEdit, onDelete, onView, selectedStudents, onSelectionChange }) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      onSelectionChange(students.map(student => student.id));
    } else {
      onSelectionChange([]);
    }
  };

  const handleSelectStudent = (studentId, checked) => {
    if (checked) {
      onSelectionChange([...selectedStudents, studentId]);
    } else {
      onSelectionChange(selectedStudents.filter(id => id !== studentId));
    }
  };

  const sortedStudents = React.useMemo(() => {
    if (!sortConfig.key) return students;
    
    return [...students].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      
      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [students, sortConfig]);

  const getSortIcon = (columnKey) => {
    if (sortConfig.key !== columnKey) return 'ArrowUpDown';
    return sortConfig.direction === 'asc' ? 'ArrowUp' : 'ArrowDown';
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      paid: { color: 'bg-success/10 text-success border-success/20', label: 'Paid' },
      overdue: { color: 'bg-error/10 text-error border-error/20', label: 'Overdue' }
    };
    
    const config = statusConfig[status] || statusConfig.paid;
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${config.color}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/50 border-b border-border">
            <tr>
              <th className="w-12 p-4">
                <input
                  type="checkbox"
                  checked={selectedStudents.length === students.length && students.length > 0}
                  onChange={handleSelectAll}
                  className="rounded border-border"
                />
              </th>
              <th className="text-left p-4 font-medium text-foreground">Photo</th>
              {[
                { key: 'name', label: 'Name' },
                { key: 'rollNumber', label: 'Roll Number' },
                { key: 'department', label: 'Department' },
                { key: 'year', label: 'Year' },
                { key: 'hostelBlock', label: 'Hostel' },
                { key: 'roomNumber', label: 'Room' }
                // Fee Status column removed
              ].map((column) => (
                <th key={column.key} className="text-left p-4 font-medium text-foreground">
                  <button
                    onClick={() => handleSort(column.key)}
                    className="flex items-center space-x-1 hover:text-primary transition-smooth"
                  >
                    <span>{column.label}</span>
                    <Icon name={getSortIcon(column.key)} size={14} />
                  </button>
                </th>
              ))}
              <th className="text-right p-4 font-medium text-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedStudents.map((student) => (
              <tr key={student.id} className="border-b border-border hover:bg-muted/30 transition-smooth">
                <td className="p-4">
                  <input
                    type="checkbox"
                    checked={selectedStudents.includes(student.id)}
                    onChange={(e) => handleSelectStudent(student.id, e.target.checked)}
                    className="rounded border-border"
                  />
                </td>
                <td className="p-4">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-muted">
                    <Image
                      src={student.photo}
                      alt={student.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </td>
                <td className="p-4">
                  <div className="font-medium text-foreground">{student.name}</div>
                  <div className="text-sm text-muted-foreground">{student.email}</div>
                </td>
                <td className="p-4 text-foreground">{student.rollNumber}</td>
                <td className="p-4 text-foreground">{student.department}</td>
                <td className="p-4 text-foreground">{student.year}</td>
                <td className="p-4 text-foreground">{student.hostelBlock}</td>
                <td className="p-4 text-foreground">{student.roomNumber}</td>
                {/* Fee status column removed */}
                <td className="p-4">
                  <div className="flex items-center justify-end space-x-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onView(student.id)}
                      iconName="Eye"
                      iconSize={16}
                    >
                      View
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(student.id)}
                      iconName="Edit"
                      iconSize={16}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(student.id)}
                      iconName="Trash2"
                      iconSize={16}
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-4 p-4">
        {sortedStudents.map((student) => (
          <div key={student.id} className="bg-muted/30 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={selectedStudents.includes(student.id)}
                  onChange={(e) => handleSelectStudent(student.id, e.target.checked)}
                  className="rounded border-border"
                />
                <div className="w-12 h-12 rounded-full overflow-hidden bg-muted">
                  <Image
                    src={student.photo}
                    alt={student.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div className="font-medium text-foreground">{student.name}</div>
                  <div className="text-sm text-muted-foreground">{student.rollNumber}</div>
                </div>
              </div>
              {/* Fee status badge removed */}
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-muted-foreground">Department:</span>
                <span className="ml-1 text-foreground">{student.department}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Year:</span>
                <span className="ml-1 text-foreground">{student.year}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Hostel:</span>
                <span className="ml-1 text-foreground">{student.hostelBlock}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Room:</span>
                <span className="ml-1 text-foreground">{student.roomNumber}</span>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 pt-2 border-t border-border">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onView(student.id)}
                iconName="Eye"
                iconSize={16}
              >
                View
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit(student.id)}
                iconName="Edit"
                iconSize={16}
              >
                Edit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(student.id)}
                iconName="Trash2"
                iconSize={16}
              >
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentTable;