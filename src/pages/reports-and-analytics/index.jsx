import React, { useState, useEffect } from 'react';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import MetricsCard from './components/MetricsCard';
import ReportBuilder from './components/ReportBuilder';
import ReportTable from './components/ReportTable';
import ChartSection from './components/ChartSection';
import SavedTemplates from './components/SavedTemplates';
import QuickReports from './components/QuickReports';

const ReportsAndAnalytics = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [currentReport, setCurrentReport] = useState(null);
  const [reportData, setReportData] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [savedTemplates, setSavedTemplates] = useState([]);

  // Metrics data
  const [metricsData, setMetricsData] = useState([]);
  
  // TODO: Fetch metrics data from API
  useEffect(() => {
    // Example API call to fetch metrics data
    // const fetchMetricsData = async () => {
    //   try {
    //     const response = await fetch('/api/reports/metrics');
    //     const data = await response.json();
    //     setMetricsData(data);
    //   } catch (error) {
    //     console.error('Error fetching metrics data:', error);
    //   }
    // };
    // 
    // fetchMetricsData();
  }, []);

  // Saved templates
  // TODO: Fetch saved templates from API
  useEffect(() => {
    // Example API call to fetch saved templates
    // const fetchSavedTemplates = async () => {
    //   try {
    //     const response = await fetch('/api/reports/templates');
    //     const data = await response.json();
    //     setSavedTemplates(data);
    //   } catch (error) {
    //     console.error('Error fetching saved templates:', error);
    //   }
    // };
    // 
    // fetchSavedTemplates();
  }, []);

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Reports & Analytics', path: '/reports-and-analytics' }
  ];

  const generateReportData = async (config) => {
    // TODO: Replace with actual API call to fetch report data
    // Example API call:
    // try {
    //   const response = await fetch('/api/reports/data', {
    //     method: 'POST',
    //     headers: {
    //       'Content-Type': 'application/json',
    //     },
    //     body: JSON.stringify(config),
    //   });
    //   const data = await response.json();
    //   return data;
    // } catch (error) {
    //   console.error('Error fetching report data:', error);
    //   return [];
    // }
    
    // For now, return empty array until API is implemented
    return [];
  };

  const generateChartData = async (config) => {
    // TODO: Replace with actual API call to fetch chart data
    // Example API call:
    // try {
    //   const response = await fetch('/api/reports/charts', {
    //     method: 'POST',
    //     headers: {
    //       'Content-Type': 'application/json',
    //     },
    //     body: JSON.stringify(config),
    //   });
    //   const data = await response.json();
    //   return data;
    // } catch (error) {
    //   console.error('Error fetching chart data:', error);
    //   return [];
    // }
    
    // For now, return empty array until API is implemented
    return [];
  };

  // This function returns the column configuration based on report type
  // No mock data here, just configuration
  const getReportColumns = (reportType) => {
    const baseColumns = [
      { key: 'id', label: 'Student ID' },
      { key: 'name', label: 'Name' },
      { key: 'department', label: 'Department' },
      { key: 'year', label: 'Year' },
      { key: 'room', label: 'Room' }
    ];

    switch (reportType) {
      case 'financial':
        return [
          ...baseColumns,
          { key: 'maintenanceType', label: 'Maintenance Type' },
          { key: 'amount', label: 'Amount' }
        ];
        // Fee Status field removed
      case 'occupancy':
        return [
          ...baseColumns,
          { key: 'checkIn', label: 'Check-in Date' },
          { 
            key: 'occupancyStatus', 
            label: 'Status',
            render: (value) => (
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                value === 'Active' ? 'bg-success/10 text-success' :
                value === 'Reserved'? 'bg-warning/10 text-warning' : 'bg-error/10 text-error'
              }`}>
                {value}
              </span>
            )
          }
        ];
      default:
        return baseColumns;
    }
  };

  const handleGenerateReport = async (config) => {
    setIsLoading(true);
    setCurrentReport(config);

    try {
      // Call the API functions to get data
      const data = await generateReportData(config);
      const charts = await generateChartData(config);
      
      setReportData(data);
      setChartData(charts);
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateQuickReport = async (config, title) => {
    setIsLoading(true);
    setCurrentReport({ ...config, title });

    try {
      // Call the API functions to get data
      const data = await generateReportData(config);
      const charts = await generateChartData(config);
      
      setReportData(data);
      setChartData(charts);
    } catch (error) {
      console.error('Error generating quick report:', error);
      // TODO: Add error handling/notification
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveTemplate = async (template) => {
    try {
      const newTemplate = {
        ...template,
        id: Date.now(),
        createdAt: new Date().toISOString().split('T')[0],
        lastUsed: null
      };
      
      // TODO: Replace with actual API call to save template
      // Example API call:
      // const response = await fetch('/api/reports/templates', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify(newTemplate),
      // });
      // const savedTemplate = await response.json();
      
      // For now, just update local state
      setSavedTemplates(prev => [...prev, newTemplate]);
      alert('Template saved successfully!');
    } catch (error) {
      console.error('Error saving template:', error);
      // TODO: Add error handling/notification
    }
  };

  const handleLoadTemplate = (template) => {
    handleGenerateReport(template);
  };

  const handleDeleteTemplate = async (templateId) => {
    try {
      // TODO: Replace with actual API call to delete template
      // Example API call:
      // await fetch(`/api/reports/templates/${templateId}`, {
      //   method: 'DELETE'
      // });
      
      // For now, just update local state
      setSavedTemplates(prev => prev.filter(t => t.id !== templateId));
    } catch (error) {
      console.error('Error deleting template:', error);
      // TODO: Add error handling/notification
    }
  };

  const handleExportReport = (data, format) => {
    if (!data || data.length === 0) {
      console.warn('No report data to export');
      return;
    }
    
    try {
      if (format === 'csv') {
        // Create CSV content with headers
        const headers = Object.keys(data[0]);
        const csvContent = headers.join(',') + '\n' + 
          data.map(row => headers.map(header => row[header]).join(',')).join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${currentReport?.title || 'report'}_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
      } else {
        console.log(`Export as ${format} would be implemented here`);
      }
    } catch (error) {
      console.error('Error exporting report:', error);
    }
  };

  const getReportTitle = () => {
    if (!currentReport) return 'Generate a Report';
    
    const typeLabels = {
      occupancy: 'Occupancy Report',
      financial: 'Financial Report',
      demographics: 'Student Demographics',
      utilization: 'Room Utilization Report',
      maintenance: 'Maintenance Report'
    };
    
    return currentReport.title || typeLabels[currentReport.type] || 'Report Results';
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Breadcrumb items={breadcrumbItems} />
          
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Reports & Analytics</h1>
            <p className="text-muted-foreground">
              Generate comprehensive reports and analyze hostel management data with advanced filtering and export capabilities.
            </p>
          </div>

          {/* Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {metricsData.map((metric, index) => (
              <MetricsCard key={index} {...metric} />
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Report Builder */}
              <ReportBuilder 
                onGenerateReport={handleGenerateReport}
                onSaveTemplate={handleSaveTemplate}
              />

              {/* Charts Section */}
              {chartData.length > 0 && (
                <ChartSection charts={chartData} />
              )}

              {/* Report Table */}
              {currentReport && reportData.length > 0 && (
                <ReportTable
                  data={reportData}
                  columns={getReportColumns(currentReport.type)}
                  title={getReportTitle()}
                  onExport={handleExportReport}
                />
              )}

              {/* No Data State */}
              {currentReport && reportData.length === 0 && !isLoading && (
                <div className="bg-card border border-border rounded-lg p-12 text-center">
                  <div className="text-muted-foreground mb-4">
                    <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-foreground mb-2">No Data Found</h3>
                  <p className="text-muted-foreground">
                    No records match your current filter criteria. Try adjusting your filters or date range.
                  </p>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Quick Reports */}
              <QuickReports onGenerateQuickReport={handleGenerateQuickReport} />
              
              {/* Saved Templates */}
              <SavedTemplates
                templates={savedTemplates}
                onLoadTemplate={handleLoadTemplate}
                onDeleteTemplate={handleDeleteTemplate}
              />
            </div>
          </div>
        </div>
      </main>

      <LoadingOverlay 
        isVisible={isLoading} 
        message="Generating report..." 
        type="progress"
      />
    </div>
  );
};

export default ReportsAndAnalytics;