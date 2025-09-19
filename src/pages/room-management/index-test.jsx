import React from 'react';
import Header from '../../components/ui/Header';

const RoomManagementTest = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <h1 className="text-2xl font-bold text-foreground">Room Management Test Page</h1>
          <p className="text-muted-foreground">This is a simple test page to check routing.</p>
        </div>
      </main>
    </div>
  );
};

export default RoomManagementTest;
