import React from 'react';

const HostelOccupancy = ({ blocks = [] }) => {
  // Function to determine color based on occupancy percentage
  const getOccupancyColor = (percentage) => {
    if (percentage >= 90) return 'error';
    if (percentage >= 70) return 'warning';
    if (percentage >= 50) return 'primary';
    return 'success';
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h2 className="text-lg font-semibold text-foreground mb-4">Hostel Occupancy</h2>
      <div className="space-y-4">
        {blocks && blocks.length > 0 ? (
          blocks.map((hostel, index) => {
            const color = getOccupancyColor(hostel.percentage);
            return (
              <div key={index} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-foreground">{hostel.block}</span>
                  <span className="text-muted-foreground">{hostel.occupied}/{hostel.total}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className={`bg-${color} h-2 rounded-full transition-all duration-300`}
                    style={{ width: `${hostel.percentage}%` }}
                  />
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-4 text-muted-foreground">
            No occupancy data available
          </div>
        )}
      </div>
    </div>
  );
};

export default HostelOccupancy;