import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import SearchBar from '../../components/ui/SearchBar';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';
import StatisticsCard from './components/StatisticsCard';
import StudentTable from './components/StudentTable';
import AdvancedFilters from './components/AdvancedFilters';
import ExportDropdown from './components/ExportDropdown';
import BulkActionsBar from './components/BulkActionsBar';
import Pagination from './components/Pagination';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [filters, setFilters] = useState({});

  // State for student data
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Fetch student data from API
  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('authToken');
        if (!token) {
          setError('Authentication required');
          setLoading(false);
          return;
        }

        const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/students`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch students');
        }
        
        const result = await response.json();
        const students = result.data?.students || [];
        setStudents(students);
      } catch (error) {
        console.error('Error fetching students:', error);
        setError('Failed to load students. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchStudents();
  }, []);
  
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);

  // Statistics data - loaded from API
  const [statisticsData, setStatisticsData] = useState([]);

  // Fetch statistics data
  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (!token) return;

        const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/students/stats`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          const statsData = await response.json();
          setStatisticsData([
            {
              title: 'Total Students',
              value: statsData.data?.overview?.total || 0,
              subtitle: 'Active registrations',
              icon: 'Users',
              color: 'primary',
              trend: 'up',
              trendValue: '+12%'
            },
            {
              title: 'With Rooms',
              value: statsData.data?.overview?.with_rooms || 0,
              subtitle: `Out of ${statsData.data?.overview?.total || 0} students`,
              icon: 'Building2',
              color: 'success',
              trend: 'up',
              trendValue: '+5%'
            },
            {
              title: 'Active Students',
              value: statsData.data?.overview?.active || 0,
              subtitle: 'Currently enrolled',
              icon: 'UserCheck',
              color: 'primary',
              trend: 'up',
              trendValue: '+15%'
            }
          ]);
        }
      } catch (error) {
        console.error('Error fetching statistics:', error);
      }
    };

    fetchStatistics();
  }, []);

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Students', path: '/students' }
  ];

  const searchFilters = [
    { key: 'department', label: 'Department', placeholder: 'Enter department' },
    { key: 'year', label: 'Academic Year', placeholder: 'Enter year' },
    { key: 'hostelBlock', label: 'Hostel Block', placeholder: 'Enter block' },
    { key: 'roomNumber', label: 'Room Number', placeholder: 'Enter room number' }
  ];

  // Filter and search logic
  useEffect(() => {
    let filtered = students;

    // Apply search query
    if (searchQuery) {
      filtered = filtered.filter(student =>
        student.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.rollNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.department?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.roomNumber?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply advanced filters
    Object.keys(filters).forEach(key => {
      if (filters[key]) {
        filtered = filtered.filter(student => {
          const studentValue = student[key]?.toString().toLowerCase();
          const filterValue = filters[key].toString().toLowerCase();
          return studentValue?.includes(filterValue);
        });
      }
    });

    setFilteredStudents(filtered);
    setCurrentPage(1);
  }, [searchQuery, filters, students]);

  // Pagination logic
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedStudents = filteredStudents.slice(startIndex, startIndex + itemsPerPage);

  const handleSearch = (query, searchFilters) => {
    setSearchQuery(query);
    if (searchFilters) {
      setFilters(prev => ({ ...prev, ...searchFilters }));
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleApplyFilters = () => {
    setIsFiltersOpen(false);
  };

  const handleClearFilters = () => {
    setFilters({});
  };

  const handleAddStudent = () => {
    console.log('Navigate to add student page');
    // Navigation logic would go here
  };

  const handleViewStudent = (studentId) => {
    console.log('View student:', studentId);
    // Navigation logic would go here
  };

  const handleEditStudent = (studentId) => {
    console.log('Edit student:', studentId);
    navigate(`/edit-student-profile/${studentId}`);
  };

  const handleDeleteStudent = (studentId) => {
    console.log('Delete student:', studentId);
    setStudents(prev => prev.filter(student => student.id !== studentId));
    setSelectedStudents(prev => prev.filter(id => id !== studentId));
  };

  const handleExport = (format, scope) => {
    console.log(`Exporting ${scope} students as ${format}`);
    // Export logic would go here
  };

  const handleBulkAction = (actionId) => {
    console.log('Bulk action:', actionId, 'for students:', selectedStudents);
    if (actionId === 'delete') {
      setStudents(prev => prev.filter(student => !selectedStudents.includes(student.id)));
      setSelectedStudents([]);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        <div className="flex">
          {/* Main Content */}
          <div className={`flex-1 transition-all duration-300 ${isSidebarCollapsed ? 'mr-0' : 'mr-80'}`}>
            <div className="p-6">
              <Breadcrumb items={breadcrumbItems} />
              
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-foreground">Student Dashboard</h1>
                  <p className="text-muted-foreground">Manage and monitor all hostel student records</p>
                </div>
                
                <div className="flex items-center space-x-3">
                  <ExportDropdown 
                    selectedStudents={selectedStudents}
                    onExport={handleExport}
                  />
                  <Button
                    variant="default"
                    onClick={handleAddStudent}
                    iconName="Plus"
                    iconPosition="left"
                    iconSize={16}
                  >
                    Add New Student
                  </Button>
                </div>
              </div>

              {/* Statistics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statisticsData.map((stat, index) => (
                  <StatisticsCard key={index} {...stat} />
                ))}
              </div>

              {/* Search and Filters */}
              <div className="bg-card border border-border rounded-lg p-6 mb-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                  <div className="flex-1 lg:mr-4">
                    <SearchBar
                      onSearch={handleSearch}
                      onFilterChange={handleFilterChange}
                      placeholder="Search students by name, roll number, department, or room..."
                      filters={searchFilters}
                      showAdvancedFilters={false}
                    />
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      onClick={() => setIsFiltersOpen(true)}
                      iconName="Filter"
                      iconPosition="left"
                      iconSize={16}
                    >
                      Advanced Filters
                      {Object.keys(filters).length > 0 && (
                        <span className="ml-2 px-2 py-1 bg-primary text-primary-foreground text-xs rounded-full">
                          {Object.keys(filters).length}
                        </span>
                      )}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Student Table */}
              <StudentTable
                students={paginatedStudents}
                selectedStudents={selectedStudents}
                onSelectionChange={setSelectedStudents}
                onView={handleViewStudent}
                onEdit={handleEditStudent}
                onDelete={handleDeleteStudent}
              />

              {/* Pagination */}
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredStudents.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
                onItemsPerPageChange={setItemsPerPage}
              />
            </div>
          </div>

          {/* Right Sidebar */}
          <div className={`fixed top-16 right-0 h-full bg-card border-l border-border transition-all duration-300 z-1010 ${
            isSidebarCollapsed ? 'w-0 overflow-hidden' : 'w-80'
          }`}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-foreground">Quick Stats</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                  iconName={isSidebarCollapsed ? "ChevronLeft" : "ChevronRight"}
                  iconSize={16}
                />
              </div>

              <div className="space-y-6">
                {/* Recent Activity */}
                <div>
                  <h3 className="text-sm font-medium text-foreground mb-3">Recent Check-ins</h3>
                  <div className="text-center py-4 text-muted-foreground">
                    No recent activities
                  </div>
                </div>

                {/* Fee Status Overview section removed */}

                {/* Hostel Occupancy */}
                <div>
                  <h3 className="text-sm font-medium text-foreground mb-3">Hostel Occupancy</h3>
                  <div className="text-center py-4 text-muted-foreground">
                    No occupancy data available
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Advanced Filters Sidebar */}
        <AdvancedFilters
          isOpen={isFiltersOpen}
          onClose={() => setIsFiltersOpen(false)}
          filters={filters}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onClearFilters={handleClearFilters}
        />

        {/* Bulk Actions Bar */}
        <BulkActionsBar
          selectedCount={selectedStudents.length}
          onBulkAction={handleBulkAction}
          onClearSelection={() => setSelectedStudents([])}
        />
      </main>
    </div>
  );
};

export default StudentDashboard;