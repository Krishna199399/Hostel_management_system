import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const LoginForm = ({ onLogin, isLoading, error }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  // Authentication will be handled by the AuthContext
  // which will make API calls to the backend

  // Set error from parent component
  useEffect(() => {
    if (error) {
      setErrors(prev => ({ ...prev, general: error }));
    }
  }, [error]);

  // Authentication will be handled by the backend API

  const validateForm = () => {
    const newErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Clear any previous errors
    setErrors({});
    
    // Call parent login handler which will use AuthContext to authenticate
    if (onLogin) {
      onLogin(formData);
    }
  };

  const handleForgotPassword = () => {
    // Navigate to forgot password page
    window.location.href = '/forgot-password';
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-card border border-border rounded-lg shadow-elevation-2 p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <Icon name="Shield" size={32} color="white" />
          </div>
          <h1 className="text-2xl font-semibold text-foreground mb-2">Admin Login</h1>
          <p className="text-sm text-muted-foreground">
            Sign in to access the hostel management system
          </p>
        </div>

        {/* General Error Message */}
        {errors.general && (
          <div className="mb-6 p-3 bg-error/10 border border-error/20 rounded-lg flex items-center space-x-2">
            <Icon name="AlertCircle" size={16} className="text-error flex-shrink-0" />
            <span className="text-sm text-error">{errors.general}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Username"
            type="text"
            name="username"
            placeholder="Enter your username"
            value={formData.username}
            onChange={handleInputChange}
            error={errors.username}
            required
            disabled={isLoading}
          />

          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleInputChange}
              error={errors.password}
              required
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-9 text-muted-foreground hover:text-foreground transition-smooth"
              disabled={isLoading}
            >
              <Icon name={showPassword ? 'EyeOff' : 'Eye'} size={16} />
            </button>
          </div>

          <Button
            type="submit"
            variant="default"
            size="lg"
            fullWidth
            loading={isLoading}
            disabled={isLoading}
          >
            Sign In
          </Button>
        </form>

        {/* Create New Account Button */}
        <div className="mt-4 text-center">
          <Link to="/admin-register" className="w-full">
            <Button
              type="button"
              variant="outline"
              size="lg"
              fullWidth
              iconName="UserPlus"
              iconPosition="left"
              disabled={isLoading}
            >
              Create New Account
            </Button>
          </Link>
        </div>

        {/* Forgot Password Link */}
        <div className="mt-4 text-center">
          <Link to="/forgot-password">
            <button
              type="button"
              className="text-sm text-primary hover:text-primary/80 transition-smooth"
              disabled={isLoading}
            >
              Forgot your password?
            </button>
          </Link>
        </div>

        {/* Mock Credentials Info */}
        <div className="mt-8 p-4 bg-muted/50 rounded-lg">
          <div className="text-xs text-muted-foreground text-center mb-2">
            Demo Credentials:
          </div>
          <div className="text-xs text-muted-foreground space-y-1">
            <div>Admin: admin / admin123</div>
            <div>Warden: warden / warden123</div>
            <div>Staff: staff / staff123</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;