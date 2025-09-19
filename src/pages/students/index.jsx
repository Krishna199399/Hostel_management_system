import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Button from '../../components/ui/Button';
import SearchBar from '../../components/ui/SearchBar';
import Icon from '../../components/AppIcon';
import StudentList from './components/StudentList';
import FilterPanel from './components/FilterPanel';

const Students = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    department: '',
    status: '',
    roomType: ''
  });
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    departments: []
  });
  
  // Fetch student data and statistics from API
  const fetchData = async () => {
    try {
      const token = localStorage.getItem('authToken');
      console.log('Auth token from localStorage:', token ? 'Token exists' : 'No token found');
      
      if (!token) {
        console.log('No auth token, redirecting to login');
        navigate('/admin-login');
        return;
      }
      
      const apiUrl = `${import.meta.env.VITE_API_URL || ''}/api/students`;
      console.log('Making API call to:', apiUrl);
      console.log('Using token:', token.substring(0, 20) + '...');
      
      // Fetch students
      const studentsResponse = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!studentsResponse.ok) {
        if (studentsResponse.status === 401) {
          // Unauthorized, redirect to login
          navigate('/admin-login');
          return;
        }
        throw new Error('Failed to fetch students');
      }
      
      const studentsData = await studentsResponse.json();
      console.log('Raw API response:', studentsData);
      
      // Handle the API response structure correctly
      let studentsArray = [];
      if (studentsData.success && studentsData.data && studentsData.data.students) {
        studentsArray = studentsData.data.students;
      } else if (Array.isArray(studentsData)) {
        // Fallback for direct array response
        studentsArray = studentsData;
      } else {
        console.error('Unexpected API response structure:', studentsData);
        studentsArray = [];
      }
      
      // Transform data to match frontend structure
      const transformedData = studentsArray.map(student => {
        // Debug: Log the raw student data to understand the structure
        console.log('Raw student data:', {
          id: student._id,
          name: student.name,
          room_number: student.room_number,
          bed_number: student.bed_number,
          room: student.room,
          block: student.block,
          allKeys: Object.keys(student)
        });
        
        // Handle room assignment display - check multiple possible sources
        let roomDisplay = 'Not Assigned';
        
        // Check all possible room data sources
        if (student.room && student.room.room_number) {
          // If room is a nested object (from populated query)
          roomDisplay = student.room.room_number;
          if (student.room.bed_number || student.bed_number) {
            roomDisplay += ` (Bed ${student.room.bed_number || student.bed_number})`;
          }
        } else if (student.room_number) {
          // If room_number is directly on student document
          roomDisplay = student.room_number;
          if (student.bed_number) {
            roomDisplay += ` (Bed ${student.bed_number})`;
          }
        } else if (student.hostel_name && student.block) {
          // Alternative structure - check for hostel details
          roomDisplay = `${student.block}`;
          if (student.room_number) {
            roomDisplay = student.room_number;
          }
          if (student.bed_number) {
            roomDisplay += ` (Bed ${student.bed_number})`;
          }
        }
        
        console.log('Calculated roomDisplay for', student.name, ':', roomDisplay);
        
        return {
          id: student._id, // Use _id from MongoDB
          _id: student._id, // Keep original _id for API operations
          studentId: student.student_id || student.id_number,
          name: student.name,
          email: student.email,
          contact: student.phone || student.mobile,
          department: student.course || student.department,
          roomNo: roomDisplay,
          status: student.status ? student.status.charAt(0).toUpperCase() + student.status.slice(1) : 'Active',
          photo: student.profile_image || student.photo
        };
      });
      
      setStudents(transformedData);
      
      // Fetch statistics
      const statsResponse = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/students/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };
  
  useEffect(() => {
    fetchData();
  }, [navigate]);
  const [filteredStudents, setFilteredStudents] = useState([]);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, filters, students]); // Add students as dependency

  const applyFilters = () => {
    let filtered = [...students];
    console.log('Applying filters - Total students:', students.length, 'Search query:', searchQuery, 'Filters:', filters);

    // Apply search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(student => {
        const nameMatch = student.name?.toLowerCase().includes(query);
        const idMatch = student.studentId?.toLowerCase().includes(query);
        const emailMatch = student.email?.toLowerCase().includes(query);
        const matches = nameMatch || idMatch || emailMatch;
        
        // Debug log for search matching
        if (query && student.name?.toLowerCase().includes('karna')) {
          console.log('Checking student:', student.name, {
            nameMatch,
            idMatch,
            emailMatch,
            matches,
            query
          });
        }
        
        return matches;
      });
    }

    // Apply filters
    if (filters.department) {
      filtered = filtered.filter(student => student.department === filters.department);
    }
    if (filters.status) {
      filtered = filtered.filter(student => student.status === filters.status);
    }
    if (filters.roomType) {
      filtered = filtered.filter(student => student.roomNo && student.roomNo.startsWith(filters.roomType));
    }

    console.log('Filtered result:', filtered.length, 'students');
    setFilteredStudents(filtered);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleFilterReset = () => {
    setFilters({
      department: '',
      status: '',
      roomType: ''
    });
    setSearchQuery(''); // Also clear search when resetting filters
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Students', path: '/students' }
  ];

  const handleAddStudent = () => {
    navigate('/add-new-student');
  };

  const handleFilter = () => {
    setShowFilters(!showFilters);
  };
  
  // Check if any filters are active
  const hasActiveFilters = filters.department || filters.status || filters.roomType;

  const handleSearch = (value) => {
    setSearchQuery(value);
    // Search logic is handled by the applyFilters effect
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <Breadcrumb items={breadcrumbItems} />
          <div className="flex justify-between items-center mt-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Students</h1>
              <p className="text-muted-foreground">Manage and monitor all hostel student records</p>
            </div>
            <Button
              onClick={handleAddStudent}
              className="bg-primary text-white"
              iconName="Plus"
              iconPosition="left"
              iconSize={16}
            >
              Add New Student
            </Button>
          </div>
        </div>
        
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Students</p>
                <h3 className="text-2xl font-bold">{stats.total || students.length}</h3>
              </div>
              <div className="p-3 bg-blue-50 rounded-full">
                <Icon name="Users" size={20} className="text-blue-500" />
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500 flex items-center">
                <Icon name="TrendingUp" size={14} className="text-green-500 mr-1" />
                <span className="text-green-500 font-medium">12%</span> increase this month
              </p>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500 mb-1">Active Students</p>
                <h3 className="text-2xl font-bold">{stats.active || students.filter(s => s.status === 'Active').length}</h3>
              </div>
              <div className="p-3 bg-green-50 rounded-full">
                <Icon name="UserCheck" size={20} className="text-green-500" />
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500 flex items-center">
                <span className="text-green-500 font-medium">
                  {stats.total ? Math.round((stats.active / stats.total) * 100) : 
                   Math.round((students.filter(s => s.status === 'Active').length / students.length) * 100)}%
                </span> of total students
              </p>
            </div>
          </div>
          
          {/* Top Department Card */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500 mb-1">
                  Top Department
                </p>
                <h3 className="text-2xl font-bold">
                  {stats.departments && stats.departments[0] ? 
                    stats.departments[0].course || 'N/A' :
                    students.length > 0 ? 
                      [...students.reduce((acc, s) => {
                        const dept = s.department || 'Unknown';
                        acc.set(dept, (acc.get(dept) || 0) + 1);
                        return acc;
                      }, new Map())]
                      .sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A'
                    : '0'}
                </h3>
              </div>
              <div className="p-3 bg-purple-50 rounded-full">
                <Icon name="Laptop" size={20} className="text-purple-500" />
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500 flex items-center">
                <span className="text-purple-500 font-medium">
                  {stats.departments && stats.departments[0] && stats.total ? 
                    Math.round((stats.departments[0].count / stats.total) * 100) :
                    students.length > 0 ? 
                      Math.round(([...students.reduce((acc, s) => {
                        const dept = s.department || 'Unknown';
                        acc.set(dept, (acc.get(dept) || 0) + 1);
                        return acc;
                      }, new Map())]
                      .sort((a, b) => b[1] - a[1])[0]?.[1] || 0) / students.length * 100)
                    : 0}%
                </span> of total students
              </p>
            </div>
            <div className="mt-2">
              <p className="text-xs text-gray-400">
                {stats.departments && stats.departments[0] ? 
                  `${stats.departments[0].count} students` :
                  students.length > 0 ? 
                    `${[...students.reduce((acc, s) => {
                      const dept = s.department || 'Unknown';
                      acc.set(dept, (acc.get(dept) || 0) + 1);
                      return acc;
                    }, new Map())]
                    .sort((a, b) => b[1] - a[1])[0]?.[1] || 0} students`
                  : '0 students'}
              </p>
            </div>
          </div>
          
        </div>

        {/* Search and Filter Section */}
        <div className="mb-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <SearchBar
                value={searchQuery}
                onChange={handleSearch}
                placeholder="Search students..."
                className="w-full"
              />
            </div>
            <Button 
              variant={hasActiveFilters ? "default" : "outline"}
              onClick={handleFilter}
              className={`flex items-center gap-2 ${hasActiveFilters ? 'bg-primary text-white' : ''}`}
            >
              <span>Filter</span>
              {hasActiveFilters && (
                <span className="bg-white text-primary text-xs px-2 py-0.5 rounded-full font-medium">
                  {Object.values(filters).filter(v => v).length}
                </span>
              )}
              <Icon name={showFilters ? 'ChevronUp' : 'ChevronDown'} size={16} />
            </Button>
          </div>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <FilterPanel
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={handleFilterReset}
            onApply={applyFilters}
          />
        )}

        {/* Results Summary */}
        {(hasActiveFilters || searchQuery) && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon name="Filter" size={16} className="text-blue-600" />
                <span className="text-sm text-blue-800">
                  Showing {filteredStudents.length} of {students.length} students
                  {searchQuery && ` matching "${searchQuery}"`}
                </span>
              </div>
              <button
                onClick={handleFilterReset}
                className="text-sm text-blue-600 hover:text-blue-800 underline"
              >
                Clear all {hasActiveFilters && searchQuery ? 'filters & search' : hasActiveFilters ? 'filters' : 'search'}
              </button>
            </div>
          </div>
        )}

        {/* Student List Section */}
        <div className="bg-white rounded-lg shadow">
          <StudentList 
            students={hasActiveFilters || searchQuery ? filteredStudents : students} 
            onStudentDeleted={fetchData}
          />
        </div>
      </main>
    </div>
  );
};

export default Students;
