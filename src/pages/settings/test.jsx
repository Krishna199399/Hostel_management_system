import React from 'react';
import Header from '../../components/ui/Header';

const TestSettings = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Settings Test Page</h1>
          <p className="text-muted-foreground">This is a test to make sure the settings page works</p>
          
          <div className="mt-8 bg-white p-6 rounded-lg border">
            <h2 className="text-xl font-semibold mb-4">Settings are working!</h2>
            <p>If you can see this page, then the routing and basic setup is working correctly.</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default TestSettings;
