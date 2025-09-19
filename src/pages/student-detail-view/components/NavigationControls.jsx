import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const NavigationControls = ({ currentStudent, allStudents, onNavigate }) => {
  const currentIndex = allStudents.findIndex(student => student.studentId === currentStudent.studentId);
  const hasPrevious = currentIndex > 0;
  const hasNext = currentIndex < allStudents.length - 1;

  const handlePrevious = () => {
    if (hasPrevious) {
      const previousStudent = allStudents[currentIndex - 1];
      onNavigate(previousStudent);
    }
  };

  const handleNext = () => {
    if (hasNext) {
      const nextStudent = allStudents[currentIndex + 1];
      onNavigate(nextStudent);
    }
  };

  const handleBackToDashboard = () => {
    console.log('Navigating to student dashboard');
    // Handle navigation to dashboard
  };

  return (
    <div className="flex items-center justify-between bg-card border border-border rounded-lg p-4 mb-6">
      {/* Back to Dashboard */}
      <Button
        variant="outline"
        size="sm"
        onClick={handleBackToDashboard}
        iconName="ArrowLeft"
        iconPosition="left"
        iconSize={16}
      >
        Back to Dashboard
      </Button>

      {/* Student Navigation */}
      <div className="flex items-center gap-4">
        <div className="text-sm text-muted-foreground">
          Student {currentIndex + 1} of {allStudents.length}
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!hasPrevious}
            onClick={handlePrevious}
            iconName="ChevronLeft"
            iconSize={16}
          >
            Previous
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            disabled={!hasNext}
            onClick={handleNext}
            iconName="ChevronRight"
            iconSize={16}
          >
            Next
          </Button>
        </div>
      </div>

      {/* Student Selector */}
      <div className="flex items-center gap-2">
        <Icon name="Search" size={16} className="text-muted-foreground" />
        <select 
          className="text-sm border border-border rounded-md px-3 py-1 bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          value={currentStudent.studentId}
          onChange={(e) => {
            const selectedStudent = allStudents.find(student => student.studentId === e.target.value);
            if (selectedStudent) {
              onNavigate(selectedStudent);
            }
          }}
        >
          {allStudents.map((student) => (
            <option key={student.studentId} value={student.studentId}>
              {student.name} ({student.studentId})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default NavigationControls;