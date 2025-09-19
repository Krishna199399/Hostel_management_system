import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LoginHeader from '../admin-login/components/LoginHeader';
import LoginFooter from '../admin-login/components/LoginFooter';
import HeroSection from '../admin-login/components/HeroSection';
import RegisterForm from './components/RegisterForm';

const AdminRegister = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (userData) => {
    setIsLoading(true);
    setRegisterError('');
    
    try {
      console.log('Attempting to register with:', { ...userData, password: '***' });
      console.log('API URL:', `${import.meta.env.VITE_API_URL || ''}/api/auth/register`);
      
      const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': window.location.origin
        },
        body: JSON.stringify(userData),
        credentials: 'include'
      });
      
      console.log('Registration response status:', response.status);
      console.log('Registration response headers:', [...response.headers.entries()]);
      
      const responseText = await response.text();
      console.log('Registration response text:', responseText);
      
      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch (e) {
        console.error('Error parsing response:', e);
        throw new Error('Invalid response from server');
      }
      
      if (!response.ok) {
        console.error('Registration error response:', responseData);
        throw new Error(responseData.message || 'Registration failed');
      }
      
      const data = responseData;
      console.log('Registration successful:', data);
      
      // Store token in localStorage
      localStorage.setItem('authToken', data.token);
      
      // Navigate to dashboard
      navigate('/admin-dashboard');
    } catch (error) {
      console.error('Registration error:', error);
      setRegisterError(error.message || 'Failed to register. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <LoginHeader />
      
      {/* Main Content */}
      <main className="flex-1 flex">
        <div className="flex-1 grid lg:grid-cols-2 min-h-full">
          {/* Left Side - Registration Form */}
          <div className="flex items-center justify-center p-6 lg:p-12">
            <RegisterForm onRegister={handleRegister} isLoading={isLoading} error={registerError} />
          </div>
          
          {/* Right Side - Hero Section */}
          <HeroSection />
        </div>
      </main>
      
      {/* Footer */}
      <LoginFooter />
    </div>
  );
};

export default AdminRegister;