import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const SavedTemplates = ({ templates, onLoadTemplate, onDeleteTemplate }) => {
  const [expandedTemplate, setExpandedTemplate] = useState(null);

  const handleLoadTemplate = (template) => {
    onLoadTemplate(template);
  };

  const handleDeleteTemplate = (templateId) => {
    if (window.confirm('Are you sure you want to delete this template?')) {
      onDeleteTemplate(templateId);
    }
  };

  const toggleExpanded = (templateId) => {
    setExpandedTemplate(expandedTemplate === templateId ? null : templateId);
  };

  const getReportTypeLabel = (type) => {
    const types = {
      occupancy: 'Occupancy Report',
      financial: 'Financial Report',
      demographics: 'Student Demographics',
      utilization: 'Room Utilization',
      maintenance: 'Maintenance Report'
    };
    return types[type] || type;
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center space-x-3 mb-6">
        <Icon name="BookmarkPlus" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Saved Templates</h2>
      </div>

      {templates.length === 0 ? (
        <div className="text-center py-8">
          <Icon name="FileX" size={48} className="text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No saved templates yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            Create and save report templates for quick access
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {templates.map((template) => (
            <div key={template.id} className="border border-border rounded-lg overflow-hidden">
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h3 className="font-medium text-foreground">{template.templateName}</h3>
                      <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                        {getReportTypeLabel(template.type)}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                      <span>Created: {template.createdAt}</span>
                      <span>Last used: {template.lastUsed || 'Never'}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleExpanded(template.id)}
                      iconName={expandedTemplate === template.id ? "ChevronUp" : "ChevronDown"}
                      iconSize={16}
                    >
                      Details
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleLoadTemplate(template)}
                      iconName="Play"
                      iconSize={16}
                    >
                      Load
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteTemplate(template.id)}
                      iconName="Trash2"
                      iconSize={16}
                      className="text-error hover:text-error"
                    >
                    </Button>
                  </div>
                </div>
              </div>
              
              {expandedTemplate === template.id && (
                <div className="px-4 pb-4 border-t border-border bg-muted/30">
                  <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
                    <div>
                      <span className="font-medium text-foreground">Date Range:</span>
                      <span className="ml-2 text-muted-foreground">
                        {template.dateRange.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                    </div>
                    
                    {template.department && (
                      <div>
                        <span className="font-medium text-foreground">Department:</span>
                        <span className="ml-2 text-muted-foreground">{template.department}</span>
                      </div>
                    )}
                    
                    {template.year && (
                      <div>
                        <span className="font-medium text-foreground">Year:</span>
                        <span className="ml-2 text-muted-foreground">Year {template.year}</span>
                      </div>
                    )}
                    
                    {template.hostelBlock && (
                      <div>
                        <span className="font-medium text-foreground">Hostel Block:</span>
                        <span className="ml-2 text-muted-foreground">Block {template.hostelBlock}</span>
                      </div>
                    )}
                    
                    {/* Fee Status section removed */}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedTemplates;