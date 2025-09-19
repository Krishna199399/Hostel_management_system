import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';
import LoadingOverlay from '../../components/ui/LoadingOverlay';

const Reports = () => {
  const { apiRequest } = useAuth();
  const navigate = useNavigate();
  
  // State management
  const [isLoading, setIsLoading] = useState(false);
  const [reportData, setReportData] = useState({
    occupancy: null,
    payments: null,
    demographics: null,
    rooms: null,
    maintenance: null,
    attendance: null
  });
  const [scheduledReports, setScheduledReports] = useState([]);
  const [isGenerating, setIsGenerating] = useState({});
  const [error, setError] = useState('');
  
  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Reports', path: '/reports' }
  ];

  const reportTypes = [
    {
      id: 'occupancy',
      title: 'Occupancy Report',
      description: 'View current hostel occupancy statistics',
      icon: 'Home',
      color: 'primary',
      borderColor: '#3b82f6'
    },
    {
      id: 'rooms',
      title: 'Room Allocation',
      description: 'View room allocation statistics',
      icon: 'LayoutGrid',
      color: 'warning',
      borderColor: '#f59e0b'
    },
    {
      id: 'maintenance',
      title: 'Maintenance Requests',
      description: 'Track maintenance issues and resolutions',
      icon: 'Wrench',
      color: 'error',
      borderColor: '#ef4444'
    }
  ];

  // Load initial data
  useEffect(() => {
    loadReportsData();
    loadScheduledReports();
  }, []);

  const loadReportsData = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      // Fetch basic statistics for each report type
      const [roomsData, studentsData, paymentsData] = await Promise.all([
        apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/rooms/stats`).catch(() => null),
        apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/students/stats`).catch(() => null),
        apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/payments/stats`).catch(() => null)
      ]);

      setReportData({
        occupancy: roomsData?.data,
        payments: paymentsData?.data,
        demographics: studentsData?.data,
        rooms: roomsData?.data,
        maintenance: null,
        attendance: null
      });
      
    } catch (error) {
      console.error('Error loading reports data:', error);
      setError('Failed to load reports data');
    } finally {
      setIsLoading(false);
    }
  };

  const loadScheduledReports = async () => {
    try {
      // Mock scheduled reports - in a real app this would come from API
      const mockScheduled = [
        {
          id: 1,
          name: 'Weekly Occupancy Summary',
          frequency: 'Every Monday',
          nextRun: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          recipients: 5,
          active: true
        },
        {
          id: 2,
          name: 'Monthly Financial Report',
          frequency: '1st of month',
          nextRun: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1),
          recipients: 3,
          active: true
        },
        {
          id: 3,
          name: 'Student Demographics Analysis',
          frequency: 'Quarterly',
          nextRun: new Date(new Date().getFullYear(), new Date().getMonth() + 3, 1),
          recipients: 2,
          active: false
        }
      ];
      
      setScheduledReports(mockScheduled);
    } catch (error) {
      console.error('Error loading scheduled reports:', error);
    }
  };

  const generateReport = async (reportType) => {
    try {
      setIsGenerating(prev => ({ ...prev, [reportType.id]: true }));
      setError('');
      
      // Simulate report generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // In a real app, this would generate and download the actual report
      const reportData = await generateReportData(reportType);
      
      // Create and download CSV/PDF
      downloadReport(reportType, reportData);
      
    } catch (error) {
      console.error('Error generating report:', error);
      setError(`Failed to generate ${reportType.title}`);
    } finally {
      setIsGenerating(prev => ({ ...prev, [reportType.id]: false }));
    }
  };

  const generateReportData = async (reportType) => {
    switch (reportType.id) {
      case 'occupancy':
        return await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/reports/occupancy`).catch(() => mockOccupancyData());
      case 'payments':
        return await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/reports/payments`).catch(() => mockPaymentsData());
      case 'demographics':
        return await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/reports/demographics`).catch(() => mockDemographicsData());
      case 'rooms':
        return await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/reports/rooms`).catch(() => mockRoomsData());
      default:
        return { data: [] };
    }
  };

  const mockOccupancyData = () => ({
    data: {
      totalRooms: reportData.occupancy?.total_rooms || 50,
      occupiedRooms: reportData.occupancy?.occupied_rooms || 42,
      occupancyRate: reportData.occupancy?.occupancy_percentage || 84,
      availableRooms: reportData.occupancy?.available_rooms || 8,
      maintenanceRooms: reportData.occupancy?.maintenance_rooms || 2
    }
  });

  const mockPaymentsData = () => ({
    data: {
      totalRevenue: 125000,
      pendingPayments: 15000,
      overduePayments: 5000,
      collectionRate: 92.5
    }
  });

  const mockDemographicsData = () => ({
    data: {
      totalStudents: reportData.demographics?.total_students || 180,
      maleStudents: reportData.demographics?.male_count || 95,
      femaleStudents: reportData.demographics?.female_count || 85,
      averageAge: 21.5,
      yearDistribution: {
        '1': 45,
        '2': 50,
        '3': 40,
        '4': 35,
        '5': 10
      }
    }
  });

  const mockRoomsData = () => ({
    data: {
      totalRooms: reportData.rooms?.total_rooms || 50,
      roomTypes: {
        single: 15,
        double: 20,
        triple: 10,
        quad: 5
      },
      floorDistribution: {
        '1': 12,
        '2': 13,
        '3': 12,
        '4': 13
      }
    }
  });

  const downloadReport = (reportType, data) => {
    const csvData = convertToCSV(reportType, data.data);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${reportType.title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const convertToCSV = (reportType, data) => {
    switch (reportType.id) {
      case 'occupancy':
        return `Report Type,${reportType.title}\n` +
               `Generated Date,${new Date().toLocaleDateString()}\n\n` +
               `Total Rooms,${data.totalRooms}\n` +
               `Occupied Rooms,${data.occupiedRooms}\n` +
               `Available Rooms,${data.availableRooms}\n` +
               `Maintenance Rooms,${data.maintenanceRooms}\n` +
               `Occupancy Rate,${data.occupancyRate}%\n`;
               
      case 'payments':
        return `Report Type,${reportType.title}\n` +
               `Generated Date,${new Date().toLocaleDateString()}\n\n` +
               `Total Revenue,$${data.totalRevenue}\n` +
               `Pending Payments,$${data.pendingPayments}\n` +
               `Overdue Payments,$${data.overduePayments}\n` +
               `Collection Rate,${data.collectionRate}%\n`;
               
      case 'demographics':
        return `Report Type,${reportType.title}\n` +
               `Generated Date,${new Date().toLocaleDateString()}\n\n` +
               `Total Students,${data.totalStudents}\n` +
               `Male Students,${data.maleStudents}\n` +
               `Female Students,${data.femaleStudents}\n` +
               `Average Age,${data.averageAge}\n\n` +
               `Year Distribution:\n` +
               Object.entries(data.yearDistribution).map(([year, count]) => `Year ${year},${count}`).join('\n');
               
      default:
        return `Report Type,${reportType.title}\nGenerated Date,${new Date().toLocaleDateString()}\n`;
    }
  };

  const downloadAllReports = async () => {
    try {
      setIsLoading(true);
      
      for (const reportType of reportTypes) {
        if (reportData[reportType.id]) {
          await generateReport(reportType);
          // Small delay between downloads
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }
      
    } catch (error) {
      console.error('Error downloading all reports:', error);
      setError('Failed to download all reports');
    } finally {
      setIsLoading(false);
    }
  };

  const viewReport = (reportType) => {
    // Navigate to the respective detailed report page
    switch (reportType.id) {
      case 'occupancy':
        navigate('/reports/occupancy');
        break;
      case 'rooms':
        navigate('/reports/room-allocation');
        break;
      case 'maintenance':
        navigate('/reports/maintenance');
        break;
      default:
        console.warn('Unknown report type:', reportType.id);
    }
  };

  const scheduleNewReport = () => {
    // In a real app, this would open a scheduling modal
    alert('Schedule New Report - This would open a scheduling configuration modal.');
  };

  const editScheduledReport = (report) => {
    alert(`Edit ${report.name} - This would open the edit modal for this scheduled report.`);
  };

  const getReportStats = (reportType) => {
    const data = reportData[reportType.id];
    if (!data) return null;
    
    switch (reportType.id) {
      case 'occupancy':
        return `${data.occupancy_percentage || 0}% occupied`;
      case 'payments':
        return data.total_revenue ? `$${data.total_revenue?.toLocaleString()}` : 'No data';
      case 'demographics':
        return `${data.total_students || 0} students`;
      case 'rooms':
        return `${data.total_rooms || 0} rooms`;
      default:
        return 'Available';
    }
  };

  if (isLoading) {
    return <LoadingOverlay isVisible={true} message="Loading reports data..." />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Breadcrumb items={breadcrumbItems} />
          
          {/* Page Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Reports</h1>
              <p className="text-muted-foreground">Generate and manage hostel reports and analytics</p>
            </div>
            <Button
              variant="default"
              onClick={downloadAllReports}
              disabled={isLoading}
              iconName="Download"
              iconPosition="left"
              iconSize={16}
            >
              Download All Reports
            </Button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2">
                <Icon name="AlertCircle" size={20} className="text-red-600" />
                <span className="text-red-800">{error}</span>
              </div>
            </div>
          )}

          {/* Reports Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {reportTypes.map((report) => (
              <div
                key={report.id}
                className="bg-card border border-border rounded-lg p-6 hover:shadow-lg transition-all duration-200"
                style={{ borderTopColor: report.borderColor, borderTopWidth: '4px' }}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Icon name={report.icon} size={24} className="text-primary" />
                  </div>
                  <div className="text-xs text-muted-foreground font-medium">
                    {getReportStats(report) || 'No data'}
                  </div>
                </div>
                
                <h3 className="text-lg font-semibold text-foreground mb-2">{report.title}</h3>
                <p className="text-muted-foreground text-sm mb-4">{report.description}</p>
                
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => viewReport(report)}
                  >
                    View Report
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => generateReport(report)}
                    disabled={isGenerating[report.id]}
                    iconName={isGenerating[report.id] ? "Loader" : "Download"}
                    iconSize={16}
                    className={isGenerating[report.id] ? 'animate-pulse' : ''}
                  >
                    {isGenerating[report.id] ? '' : 'Export'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
          
          {/* Scheduled Reports Section */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-foreground">Scheduled Reports</h2>
              <Button
                variant="outline"
                onClick={scheduleNewReport}
                iconName="Plus"
                iconPosition="left"
                iconSize={16}
              >
                Schedule New Report
              </Button>
            </div>
            
            <div className="bg-card border border-border rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-border">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Report Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Frequency</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Next Run</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Recipients</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-card divide-y divide-border">
                    {scheduledReports.map((report) => (
                      <tr key={report.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <Icon name="FileText" size={16} className="text-primary mr-3" />
                            <span className="text-sm font-medium text-foreground">{report.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">{report.frequency}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                          {report.nextRun.toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                          <div className="flex items-center">
                            <Icon name="Users" size={14} className="mr-1" />
                            {report.recipients} recipients
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            report.active 
                              ? 'bg-success/10 text-success' 
                              : 'bg-muted text-muted-foreground'
                          }`}>
                            {report.active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => editScheduledReport(report)}
                              iconName="Edit"
                              iconSize={14}
                            >
                              Edit
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-muted-foreground hover:text-error"
                              iconName="Trash2"
                              iconSize={14}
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
              
              {scheduledReports.length === 0 && (
                <div className="text-center py-12">
                  <Icon name="Calendar" size={48} className="text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">No Scheduled Reports</h3>
                  <p className="text-muted-foreground mb-4">Get started by scheduling your first automated report.</p>
                  <Button
                    variant="outline"
                    onClick={scheduleNewReport}
                    iconName="Plus"
                    iconPosition="left"
                  >
                    Schedule Report
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Reports;
