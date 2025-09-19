import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import StudentHeader from './components/StudentHeader';
import PersonalInfoCard from './components/PersonalInfoCard';
import ContactInfoCard from './components/ContactInfoCard';
import HostelAssignmentCard from './components/HostelAssignmentCard';
import GuardianInfoCard from './components/GuardianInfoCard';
import MedicalInfoCard from './components/MedicalInfoCard';
// FeeStatusCard import removed
import QuickActions from './components/QuickActions';
import NavigationControls from './components/NavigationControls';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';



const StudentDetailView = () => {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [currentStudent, setCurrentStudent] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Fetch student data from API
  useEffect(() => {
    const fetchStudentData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('authToken');
        if (!token) {
          navigate('/admin-login');
          return;
        }

        const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/students/${studentId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (!response.ok) {
          if (response.status === 401) {
            navigate('/admin-login');
            return;
          }
          throw new Error('Failed to fetch student data');
        }
        
        const data = await response.json();
        
        // Transform the data to match frontend structure
        const transformedStudent = {
          id: data._id,
          _id: data._id,
          studentId: data.student_id,
          name: data.name,
          email: data.email,
          contact: data.phone,
          phone: data.phone,
          department: data.course,
          course: data.course,
          yearOfStudy: data.year_of_study,
          year: data.year_of_study, // For StudentHeader
          roomNo: data.room && data.room.room_number ? data.room.room_number : data.room_number || 'Not Assigned',
          roomNumber: data.room && data.room.room_number ? data.room.room_number : data.room_number || 'Not Assigned',
          hostelBlock: data.room && data.room.block ? data.room.block : data.block || 'Not Assigned',
          status: data.status ? data.status.charAt(0).toUpperCase() + data.status.slice(1) : 'Active',
          photo: data.profile_image,
          dateOfBirth: data.date_of_birth,
          gender: data.gender,
          address: data.address || 'Not specified',
          // Additional fields from the student model
          city: data.city || 'Not specified',
          state: data.state || 'Not specified', 
          pincode: data.pincode || 'Not specified',
          rollNumber: data.roll_number || 'Not specified', // This field exists in the student model
          bloodGroup: data.blood_group || 'Not specified', // This field exists in the student model
          nationality: data.nationality || 'Not specified',
          religion: data.religion || 'Not specified',
          institution: data.institution || 'Not specified',
          department: data.department || data.course || 'Not specified',
          // Emergency contact info
          emergencyContactName: data.emergency_contact_name || 'Not specified',
          emergencyContactPhone: data.emergency_contact_phone || 'Not specified',
          emergencyContactRelation: data.guardian_relationship || 'Not specified',
          emergencyContactAddress: data.guardian_address || 'Not specified',
          // Guardian information - these fields exist in the registration form
          guardianName: data.guardian_name || data.emergency_contact_name || 'Not specified',
          guardianPhone: data.guardian_phone || data.emergency_contact_phone || 'Not specified',
          guardianEmail: data.guardian_email || 'Not specified',
          guardianRelation: data.guardian_relationship || 'Not specified',
          guardianOccupation: data.guardian_occupation || 'Not specified',
          guardianAddress: data.guardian_address || 'Not specified',
          // Medical information - these fields exist in the registration form
          medicalConditions: data.medical_conditions ? data.medical_conditions.split(',').map(c => c.trim()).filter(c => c) : [],
          allergies: data.allergies ? data.allergies.split(',').map(a => a.trim()).filter(a => a) : [],
          medications: data.medications ? data.medications.split(',').map(m => m.trim()).filter(m => m) : [],
          doctorContact: data.doctor_contact || 'Not specified',
          // Hostel assignment details
          bedNumber: data.bed_number || 'Not Assigned',
          roomOccupancy: data.room && data.room.capacity ? Math.round((data.room.current_occupancy / data.room.capacity) * 100) : null,
          occupiedBeds: data.room && data.room.current_occupancy ? data.room.current_occupancy : null,
          totalBeds: data.room && data.room.capacity ? data.room.capacity : null,
          // Dates
          checkInDate: data.check_in_date,
          checkOutDate: data.check_out_date,
          notes: data.notes || 'No notes available'
        };
        
        setCurrentStudent(transformedStudent);
      } catch (error) {
        console.error('Error fetching student data:', error);
        // Show error to user - student not found
        setCurrentStudent(null);
      } finally {
        setLoading(false);
      }
    };
    
    if (studentId) {
      fetchStudentData();
    }
  }, [studentId, navigate]);

  const handleEdit = () => {
    navigate(`/edit-student-profile/${studentId}`);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = async () => {
    if (!currentStudent) return;
    
    try {
      // Create new jsPDF instance
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.width;
      const pageHeight = pdf.internal.pageSize.height;
      const margin = 20;
      let currentY = margin;
      
      // Helper function to add text with proper line breaks
      const addText = (text, x, y, maxWidth, options = {}) => {
        const {
          fontSize = 10,
          fontStyle = 'normal',
          align = 'left',
          lineHeight = 5
        } = options;
        
        pdf.setFontSize(fontSize);
        pdf.setFont('helvetica', fontStyle);
        
        if (!text || text === 'undefined' || text === 'null') {
          text = 'Not specified';
        }
        
        const lines = pdf.splitTextToSize(text.toString(), maxWidth);
        pdf.text(lines, x, y, { align });
        
        return y + (lines.length * lineHeight);
      };
      
      // Header
      pdf.setFillColor(59, 130, 246); // Blue background
      pdf.rect(0, 0, pageWidth, 40, 'F');
      
      pdf.setTextColor(255, 255, 255); // White text
      currentY = addText('HOSTEL MANAGEMENT SYSTEM', margin, 15, pageWidth - 2 * margin, {
        fontSize: 16,
        fontStyle: 'bold',
        align: 'center'
      });
      
      currentY = addText('Student Information Report', margin, 25, pageWidth - 2 * margin, {
        fontSize: 12,
        align: 'center'
      });
      
      // Reset text color and position
      pdf.setTextColor(0, 0, 0);
      currentY = 50;
      
      // Student Basic Info
      currentY = addText('STUDENT INFORMATION', margin, currentY, pageWidth - 2 * margin, {
        fontSize: 14,
        fontStyle: 'bold'
      });
      
      currentY += 5;
      pdf.setDrawColor(59, 130, 246);
      pdf.line(margin, currentY, pageWidth - margin, currentY);
      currentY += 10;
      
      // Personal Information Section
      const personalInfo = [
        { label: 'Full Name:', value: currentStudent.name },
        { label: 'Student ID:', value: currentStudent.studentId },
        { label: 'Department:', value: currentStudent.department },
        { label: 'Year of Study:', value: currentStudent.yearOfStudy },
        { label: 'Date of Birth:', value: currentStudent.dateOfBirth ? new Date(currentStudent.dateOfBirth).toLocaleDateString() : 'Not specified' },
        { label: 'Gender:', value: currentStudent.gender },
        { label: 'Status:', value: currentStudent.status }
      ];
      
      personalInfo.forEach(item => {
        currentY = addText(item.label, margin, currentY, 50, {
          fontSize: 10,
          fontStyle: 'bold'
        });
        
        addText(item.value || 'Not specified', margin + 50, currentY - 5, pageWidth - margin - 70, {
          fontSize: 10
        });
        
        currentY += 8;
      });
      
      currentY += 5;
      
      // Contact Information Section
      currentY = addText('CONTACT INFORMATION', margin, currentY, pageWidth - 2 * margin, {
        fontSize: 14,
        fontStyle: 'bold'
      });
      
      currentY += 5;
      pdf.line(margin, currentY, pageWidth - margin, currentY);
      currentY += 10;
      
      const contactInfo = [
        { label: 'Phone:', value: currentStudent.phone },
        { label: 'Email:', value: currentStudent.email },
        { label: 'Address:', value: currentStudent.address }
      ];
      
      contactInfo.forEach(item => {
        currentY = addText(item.label, margin, currentY, 50, {
          fontSize: 10,
          fontStyle: 'bold'
        });
        
        currentY = addText(item.value || 'Not specified', margin + 50, currentY - 5, pageWidth - margin - 70, {
          fontSize: 10,
          lineHeight: 5
        });
        
        currentY += 3;
      });
      
      currentY += 5;
      
      // Hostel Assignment Section
      currentY = addText('HOSTEL ASSIGNMENT', margin, currentY, pageWidth - 2 * margin, {
        fontSize: 14,
        fontStyle: 'bold'
      });
      
      currentY += 5;
      pdf.line(margin, currentY, pageWidth - margin, currentY);
      currentY += 10;
      
      const hostelInfo = [
        { label: 'Room Number:', value: currentStudent.roomNo },
        { label: 'Check-in Date:', value: currentStudent.checkInDate ? new Date(currentStudent.checkInDate).toLocaleDateString() : 'Not specified' },
        { label: 'Check-out Date:', value: currentStudent.checkOutDate ? new Date(currentStudent.checkOutDate).toLocaleDateString() : 'Not specified' }
      ];
      
      hostelInfo.forEach(item => {
        currentY = addText(item.label, margin, currentY, 50, {
          fontSize: 10,
          fontStyle: 'bold'
        });
        
        addText(item.value || 'Not specified', margin + 50, currentY - 5, pageWidth - margin - 70, {
          fontSize: 10
        });
        
        currentY += 8;
      });
      
      currentY += 5;
      
      // Emergency Contact Section
      if (currentStudent.emergencyContactName || currentStudent.emergencyContactPhone) {
        currentY = addText('EMERGENCY CONTACT', margin, currentY, pageWidth - 2 * margin, {
          fontSize: 14,
          fontStyle: 'bold'
        });
        
        currentY += 5;
        pdf.line(margin, currentY, pageWidth - margin, currentY);
        currentY += 10;
        
        const emergencyInfo = [
          { label: 'Name:', value: currentStudent.emergencyContactName },
          { label: 'Phone:', value: currentStudent.emergencyContactPhone }
        ];
        
        emergencyInfo.forEach(item => {
          currentY = addText(item.label, margin, currentY, 50, {
            fontSize: 10,
            fontStyle: 'bold'
          });
          
          addText(item.value || 'Not specified', margin + 50, currentY - 5, pageWidth - margin - 70, {
            fontSize: 10
          });
          
          currentY += 8;
        });
        
        currentY += 5;
      }
      
      // Notes Section
      if (currentStudent.notes) {
        // Check if we need a new page
        if (currentY > pageHeight - 40) {
          pdf.addPage();
          currentY = margin;
        }
        
        currentY = addText('NOTES', margin, currentY, pageWidth - 2 * margin, {
          fontSize: 14,
          fontStyle: 'bold'
        });
        
        currentY += 5;
        pdf.line(margin, currentY, pageWidth - margin, currentY);
        currentY += 10;
        
        currentY = addText(currentStudent.notes, margin, currentY, pageWidth - 2 * margin, {
          fontSize: 10,
          lineHeight: 6
        });
      }
      
      // Footer
      const footerY = pageHeight - 20;
      pdf.setFontSize(8);
      pdf.setTextColor(128, 128, 128);
      pdf.text(`Generated on: ${new Date().toLocaleString()}`, margin, footerY);
      pdf.text(`Student ID: ${currentStudent.studentId}`, pageWidth - margin - 50, footerY);
      
      // Save the PDF
      const fileName = `Student_${currentStudent.name.replace(/\s+/g, '_')}_${currentStudent.studentId}.pdf`;
      pdf.save(fileName);
      
      console.log('PDF exported successfully:', fileName);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  const handleDelete = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    console.log('Deleting student record:', currentStudent.studentId);
    setShowDeleteConfirm(false);
    // Handle delete logic and navigation
  };

  const handleNavigateStudent = (student) => {
    setCurrentStudent(student);
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Students', path: '/students' },
    { label: currentStudent?.name || 'Student Details' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <LoadingOverlay isVisible={true} message="Loading student details..." />
      </div>
    );
  }

  if (!currentStudent) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-16">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-foreground mb-4">Student Not Found</h1>
              <p className="text-muted-foreground">The requested student record could not be found.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Breadcrumb items={breadcrumbItems} />
          
          {/* NavigationControls temporarily disabled until allStudents is implemented */}

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-3 space-y-6">
              <StudentHeader
                student={currentStudent}
                onEdit={handleEdit}
                onPrint={handlePrint}
                onExportPDF={handleExportPDF}
              />

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <PersonalInfoCard student={currentStudent} />
                <ContactInfoCard student={currentStudent} />
              </div>

              <HostelAssignmentCard student={currentStudent} />

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <GuardianInfoCard student={currentStudent} />
                <MedicalInfoCard student={currentStudent} />
              </div>

              {/* FeeStatusCard removed */}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              <QuickActions
                student={currentStudent}
                onEdit={handleEdit}
                onPrint={handlePrint}
                onExportPDF={handleExportPDF}
                onDelete={handleDelete}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-1030 flex items-center justify-center">
          <div className="bg-card border border-border rounded-lg p-6 shadow-elevation-3 max-w-md w-full mx-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon name="AlertTriangle" size={24} className="text-error" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Delete Student Record</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Are you sure you want to delete {currentStudent.name}'s record? This action cannot be undone.
              </p>
              <div className="flex gap-3 justify-center">
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={confirmDelete}
                >
                  Delete Record
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <LoadingOverlay isVisible={loading} message="Loading student details..." />
    </div>
  );
};

export default StudentDetailView;