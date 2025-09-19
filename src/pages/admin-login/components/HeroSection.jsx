import React from 'react';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';

const HeroSection = () => {
  const features = [
    {
      icon: 'Users',
      title: 'Student Management',
      description: 'Comprehensive student records and hostel assignments'
    },
    {
      icon: 'Shield',
      title: 'Secure Access',
      description: 'Role-based authentication and data protection'
    },
    {
      icon: 'BarChart3',
      title: 'Analytics & Reports',
      description: 'Detailed insights and exportable reports'
    },
    {
      icon: 'Clock',
      title: '24/7 Availability',
      description: 'Access your data anytime, anywhere'
    }
  ];

  return (
    <div className="hidden lg:flex lg:flex-col lg:justify-center lg:items-center h-full bg-gradient-to-br from-primary/5 to-accent/5 p-12">
      {/* Hero Image */}
      <div className="mb-8">
        <div className="w-80 h-64 rounded-lg overflow-hidden shadow-elevation-2">
          <Image
            src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop"
            alt="Modern hostel building with students"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Hero Content */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-4">
          Welcome to HostelManager
        </h2>
        <p className="text-lg text-muted-foreground max-w-md">
          Streamline your hostel administration with our comprehensive student management platform
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-2 gap-6 max-w-lg">
        {features.map((feature, index) => (
          <div key={index} className="text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Icon name={feature.icon} size={24} className="text-primary" />
            </div>
            <h3 className="text-sm font-semibold text-foreground mb-1">
              {feature.title}
            </h3>
            <p className="text-xs text-muted-foreground">
              {feature.description}
            </p>
          </div>
        ))}
      </div>

      {/* Trust Indicators */}
      <div className="mt-12 flex items-center space-x-6 text-xs text-muted-foreground">
        <div className="flex items-center space-x-1">
          <Icon name="Shield" size={14} className="text-success" />
          <span>SSL Secured</span>
        </div>
        <div className="flex items-center space-x-1">
          <Icon name="Lock" size={14} className="text-success" />
          <span>Data Protected</span>
        </div>
        <div className="flex items-center space-x-1">
          <Icon name="CheckCircle" size={14} className="text-success" />
          <span>GDPR Compliant</span>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;