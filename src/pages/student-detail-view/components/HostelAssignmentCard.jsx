import React from 'react';
import Icon from '../../../components/AppIcon';

const HostelAssignmentCard = ({ student }) => {
  const getOccupancyColor = (occupancy) => {
    if (occupancy <= 50) return 'text-success';
    if (occupancy <= 80) return 'text-warning';
    return 'text-error';
  };

  const [roommates, setRoommates] = React.useState([]);
  const [isLoadingRoommates, setIsLoadingRoommates] = React.useState(false);
  const [roommatesError, setRoommatesError] = React.useState(null);
  
  React.useEffect(() => {
    const fetchRoommates = async () => {
      if (!student || !student.hostelBlock || !student.roomNumber || 
          student.hostelBlock === 'Not Assigned' || student.roomNumber === 'Not Assigned') return;
      
      setIsLoadingRoommates(true);
      setRoommatesError(null);
      
      try {
        // TODO: Replace with actual API call to fetch roommates
        // Example API call:
        // const response = await fetch(`/api/hostels/${student.hostelBlock}/rooms/${student.roomNumber}/students?excludeId=${student.id}`);
        // if (!response.ok) {
        //   throw new Error('Failed to fetch roommates');
        // }
        // const data = await response.json();
        // setRoommates(data);
        
        // For now, simulate API call until API is implemented
        await new Promise(resolve => setTimeout(resolve, 1000));
        setRoommates([]);
      } catch (error) {
        console.error('Error fetching roommates:', error);
        setRoommatesError('Failed to load roommates');
      } finally {
        setIsLoadingRoommates(false);
      }
    };
    
    fetchRoommates();
  }, [student]);

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon name="Building" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Hostel Assignment</h2>
      </div>
      
      <div className="space-y-4">
        {/* Current Assignment */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <Icon name="Home" size={16} className="text-muted-foreground mt-1" />
            <div>
              <div className="text-sm font-medium text-muted-foreground">Hostel Block</div>
              <div className="text-sm text-foreground mt-1">{student.hostelBlock || 'Not Assigned'}</div>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <Icon name="DoorOpen" size={16} className="text-muted-foreground mt-1" />
            <div>
              <div className="text-sm font-medium text-muted-foreground">Room Number</div>
              <div className="text-sm text-foreground mt-1">{student.roomNumber || 'Not Assigned'}</div>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <Icon name="Bed" size={16} className="text-muted-foreground mt-1" />
            <div>
              <div className="text-sm font-medium text-muted-foreground">Bed Number</div>
              <div className="text-sm text-foreground mt-1">{student.bedNumber || 'Not Assigned'}</div>
            </div>
          </div>
          
          {(student.roomOccupancy || student.occupiedBeds || student.totalBeds) && (
            <div className="flex items-start gap-3">
              <Icon name="Users" size={16} className="text-muted-foreground mt-1" />
              <div>
                <div className="text-sm font-medium text-muted-foreground">Room Occupancy</div>
                <div className={`text-sm mt-1 font-medium ${getOccupancyColor(student.roomOccupancy || 0)}`}>
                  {student.roomOccupancy || 0}% ({student.occupiedBeds || 0}/{student.totalBeds || 0} beds)
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Check-in/Check-out History */}
        <div className="border border-border rounded-lg p-4">
          <h3 className="text-sm font-medium text-foreground mb-3">Check-in/Check-out History</h3>
          <div className="space-y-3">
            {student.checkInDate ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Icon name="LogIn" size={16} className="text-success" />
                  <div>
                    <div className="text-sm text-foreground">Check-in Date</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(student.checkInDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  {Math.floor((new Date() - new Date(student.checkInDate)) / (1000 * 60 * 60 * 24))} days ago
                </div>
              </div>
            ) : (
              <div className="text-center text-sm text-muted-foreground py-2">
                No check-in date available
              </div>
            )}
            
            {student.checkOutDate && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Icon name="LogOut" size={16} className="text-error" />
                  <div>
                    <div className="text-sm text-foreground">Check-out Date</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(student.checkOutDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Roommates */}
        {isLoadingRoommates ? (
          <div className="border border-border rounded-lg p-4">
            <h3 className="text-sm font-medium text-foreground mb-3">Roommates</h3>
            <div className="flex justify-center py-2">
              <div className="animate-spin w-5 h-5 border-2 border-primary border-t-transparent rounded-full" />
            </div>
          </div>
        ) : roommatesError ? (
          <div className="border border-border rounded-lg p-4">
            <h3 className="text-sm font-medium text-foreground mb-3">Roommates</h3>
            <div className="text-xs text-destructive text-center py-2">{roommatesError}</div>
          </div>
        ) : roommates.length > 0 ? (
          <div className="border border-border rounded-lg p-4">
            <h3 className="text-sm font-medium text-foreground mb-3">Roommates</h3>
            <div className="space-y-2">
              {roommates.map((roommate, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                      <Icon name="User" size={14} className="text-muted-foreground" />
                    </div>
                    <div>
                      <div className="text-sm text-foreground">{roommate.name}</div>
                      <div className="text-xs text-muted-foreground">{roommate.studentId}</div>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">Bed {roommate.bedNumber}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="border border-border rounded-lg p-4">
            <h3 className="text-sm font-medium text-foreground mb-3">Roommates</h3>
            <div className="text-xs text-muted-foreground text-center py-2">No roommates found</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HostelAssignmentCard;