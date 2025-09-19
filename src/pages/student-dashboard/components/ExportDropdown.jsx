import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ExportDropdown = ({ selectedStudents, onExport }) => {
  const [isOpen, setIsOpen] = useState(false);

  const exportOptions = [
    {
      id: 'pdf-all',
      label: 'Export All as PDF',
      description: 'Complete student records',
      icon: 'FileText',
      format: 'pdf',
      scope: 'all'
    },
    {
      id: 'csv-all',
      label: 'Export All as CSV',
      description: 'Spreadsheet format',
      icon: 'FileSpreadsheet',
      format: 'csv',
      scope: 'all'
    },
    {
      id: 'pdf-selected',
      label: 'Export Selected as PDF',
      description: `${selectedStudents.length} students selected`,
      icon: 'FileText',
      format: 'pdf',
      scope: 'selected',
      disabled: selectedStudents.length === 0
    },
    {
      id: 'csv-selected',
      label: 'Export Selected as CSV',
      description: `${selectedStudents.length} students selected`,
      icon: 'FileSpreadsheet',
      format: 'csv',
      scope: 'selected',
      disabled: selectedStudents.length === 0
    }
  ];

  const handleExport = (option) => {
    setIsOpen(false);
    onExport(option.format, option.scope);
  };

  return (
    <div className="relative">
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        iconName="Download"
        iconPosition="left"
        iconSize={16}
      >
        Export
        <Icon name="ChevronDown" size={14} className="ml-1" />
      </Button>

      {isOpen && (
        <>
          <div className="absolute top-full right-0 mt-2 w-64 bg-popover border border-border rounded-lg shadow-elevation-2 z-1010">
            <div className="p-2">
              <div className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider border-b border-border mb-2">
                Export Options
              </div>
              {exportOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => handleExport(option)}
                  disabled={option.disabled}
                  className={`w-full flex items-start space-x-3 px-3 py-3 rounded-md text-left transition-smooth ${
                    option.disabled
                      ? 'opacity-50 cursor-not-allowed' :'hover:bg-muted text-popover-foreground'
                  }`}
                >
                  <Icon name={option.icon} size={18} className="mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{option.label}</div>
                    <div className="text-xs text-muted-foreground">{option.description}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div 
            className="fixed inset-0 z-999"
            onClick={() => setIsOpen(false)}
          />
        </>
      )}
    </div>
  );
};

export default ExportDropdown;