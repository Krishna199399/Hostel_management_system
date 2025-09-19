import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import LoginForm from './components/LoginForm';
import HeroSection from './components/HeroSection';
import LoginHeader from './components/LoginHeader';
import LoginFooter from './components/LoginFooter';

const AdminLogin = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (credentials) => {
    setIsLoading(true);
    setLoginError('');
    
    try {
      // Use the login function from AuthContext
      const result = await login(credentials);
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to login');
      }
      
      // Navigation is handled in the AuthContext login function
    } catch (error) {
      console.error('Login error:', error);
      setLoginError(error.message || 'Failed to login. Please try again.');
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
          {/* Left Side - Login Form */}
          <div className="flex items-center justify-center p-6 lg:p-12">
            <LoginForm onLogin={handleLogin} isLoading={isLoading} error={loginError} />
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

export default AdminLogin;