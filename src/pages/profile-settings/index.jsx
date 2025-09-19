import React, { useState, useEffect } from 'react';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';
import { useAuth } from '../../contexts/AuthContext';

const ProfileSettings = () => {
  const { currentUser, updateProfile, changePassword } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: '',
    phone: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  
  // Load user data when component mounts
  useEffect(() => {
    if (currentUser) {
      setFormData({
        ...formData,
        name: currentUser.name || 'Admin User',
        email: currentUser.email || 'admin@hostelmanager.com',
        role: currentUser.role || 'Administrator',
        phone: currentUser.phone || '+1 (555) 123-4567'
      });
    }
  }, [currentUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Use the updateProfile function from AuthContext
      const result = await updateProfile({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        role: formData.role
      });
      
      if (result.success) {
        setIsEditing(false);
        setSuccessMessage('Profile updated successfully!');
        
        // Clear success message after 3 seconds
        setTimeout(() => {
          setSuccessMessage('');
        }, 3000);
      } else {
        console.error('Failed to update profile:', result.error);
        setSuccessMessage('Failed to update profile. Please try again.');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setSuccessMessage('An error occurred. Please try again.');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    // Validate passwords
    if (formData.newPassword !== formData.confirmPassword) {
      setSuccessMessage('New passwords do not match!');
      return;
    }
    
    try {
      // Use the changePassword function from AuthContext
      const result = await changePassword({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword
      });
      
      if (result.success) {
        // Reset password fields
        setFormData(prev => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        }));
        
        setShowPasswordSection(false);
        setSuccessMessage('Password updated successfully!');
        
        // Clear success message after 3 seconds
        setTimeout(() => {
          setSuccessMessage('');
        }, 3000);
      } else {
        console.error('Failed to update password:', result.error);
        setSuccessMessage(result.error || 'Failed to update password. Please try again.');
      }
    } catch (error) {
      console.error('Error updating password:', error);
      setSuccessMessage('An error occurred. Please try again.');
    }
  };

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Profile Settings' }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="pt-16">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <Breadcrumb items={breadcrumbItems} />
          
          <h1 className="text-2xl font-bold text-foreground mt-6 mb-8">Profile Settings</h1>
          
          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md mb-6 flex items-center">
              <Icon name="CheckCircle" size={20} className="mr-2" />
              {successMessage}
            </div>
          )}
          
          <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden mb-8">
            <div className="p-6 border-b border-border flex justify-between items-center">
              <h2 className="text-lg font-medium text-foreground">Personal Information</h2>
              {!isEditing && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2"
                >
                  <Icon name="Edit" size={16} />
                  Edit Profile
                </Button>
              )}
            </div>
            
            <div className="p-6">
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-muted-foreground mb-2">Full Name</label>
                    {isEditing ? (
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50"
                        required
                      />
                    ) : (
                      <p className="text-foreground">{formData.name}</p>
                    )}
                  </div>
                  
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-muted-foreground mb-2">Email Address</label>
                    {isEditing ? (
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50"
                        required
                      />
                    ) : (
                      <p className="text-foreground">{formData.email}</p>
                    )}
                  </div>
                  
                  <div>
                    <label htmlFor="role" className="block text-sm font-medium text-muted-foreground mb-2">Role</label>
                    {isEditing ? (
                      <select
                        id="role"
                        name="role"
                        value={formData.role}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50"
                      >
                        <option value="Administrator">Administrator</option>
                        <option value="Manager">Manager</option>
                        <option value="Staff">Staff</option>
                      </select>
                    ) : (
                      <p className="text-foreground">{formData.role}</p>
                    )}
                  </div>
                  
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-muted-foreground mb-2">Phone Number</label>
                    {isEditing ? (
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50"
                      />
                    ) : (
                      <p className="text-foreground">{formData.phone}</p>
                    )}
                  </div>
                </div>
                
                {isEditing && (
                  <div className="flex justify-end gap-3 mt-6">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsEditing(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" className="bg-primary text-white">
                      Save Changes
                    </Button>
                  </div>
                )}
              </form>
            </div>
          </div>
          
          <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
            <div className="p-6 border-b border-border flex justify-between items-center">
              <h2 className="text-lg font-medium text-foreground">Security</h2>
              {!showPasswordSection && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setShowPasswordSection(true)}
                  className="flex items-center gap-2"
                >
                  <Icon name="Lock" size={16} />
                  Change Password
                </Button>
              )}
            </div>
            
            <div className="p-6">
              {showPasswordSection ? (
                <form onSubmit={handlePasswordSubmit}>
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="currentPassword" className="block text-sm font-medium text-muted-foreground mb-2">Current Password</label>
                      <input
                        type="password"
                        id="currentPassword"
                        name="currentPassword"
                        value={formData.currentPassword}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50"
                        required
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="newPassword" className="block text-sm font-medium text-muted-foreground mb-2">New Password</label>
                      <input
                        type="password"
                        id="newPassword"
                        name="newPassword"
                        value={formData.newPassword}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50"
                        required
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="confirmPassword" className="block text-sm font-medium text-muted-foreground mb-2">Confirm New Password</label>
                      <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="flex justify-end gap-3 mt-6">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setShowPasswordSection(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      className="bg-primary text-white"
                      disabled={formData.newPassword !== formData.confirmPassword}
                    >
                      Update Password
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-foreground font-medium">Password</p>
                    <p className="text-muted-foreground text-sm">Last updated 30 days ago</p>
                  </div>
                  <div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <Icon name="Shield" size={12} className="mr-1" />
                      Secure
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;