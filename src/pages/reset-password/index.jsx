import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import LoginHeader from '../admin-login/components/LoginHeader';
import LoginFooter from '../admin-login/components/LoginFooter';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [tokenValid, setTokenValid] = useState(true);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);

  useEffect(() => {
    // Verify token validity when component mounts
    const verifyToken = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/auth/reset-password/${token}`, {
          method: 'GET'
        });
        
        if (!response.ok) {
          setTokenValid(false);
          setError('Password reset link is invalid or has expired');
        }
      } catch (err) {
        setTokenValid(false);
        setError('Failed to verify reset link. Please try again.');
      }
    };
    
    if (token) {
      verifyToken();
    } else {
      setTokenValid(false);
      setError('Invalid reset link');
    }
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validatePassword = (password) => {
    if (password.length < 8) {
      return 'Password must be at least 8 characters long';
    }
    
    // Check for common patterns
    if (/^12345678/.test(password) || /^password$/i.test(password) || /^admin$/i.test(password)) {
      return 'Password is too common. Please choose a stronger password';
    }
    
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Reset error state
    setError('');
    
    // Validate passwords
    const { password, confirmPassword } = formData;
    
    if (!password) {
      setError('Password is required');
      return;
    }
    
    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/auth/reset-password/${token}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ password })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to reset password');
      }
      
      // Show success message
      setSuccess(true);
      
      // Redirect to login page after 3 seconds
      setTimeout(() => {
        navigate('/admin-login');
      }, 3000);
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setPasswordVisible(!passwordVisible);
  };

  const toggleConfirmPasswordVisibility = () => {
    setConfirmPasswordVisible(!confirmPasswordVisible);
  };

  if (!tokenValid) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <LoginHeader />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md mx-auto">
            <div className="bg-card border border-border rounded-lg shadow-elevation-2 p-8 text-center">
              <div className="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon name="XCircle" size={32} className="text-error" />
              </div>
              <h1 className="text-2xl font-semibold text-foreground mb-2">Invalid Reset Link</h1>
              <p className="text-sm text-muted-foreground mb-6">{error}</p>
              <Link to="/forgot-password">
                <Button variant="default" fullWidth>
                  Request New Reset Link
                </Button>
              </Link>
            </div>
          </div>
        </main>
        <LoginFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <LoginHeader />
      
      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md mx-auto">
          <div className="bg-card border border-border rounded-lg shadow-elevation-2 p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon name="Lock" size={32} color="white" />
              </div>
              <h1 className="text-2xl font-semibold text-foreground mb-2">Reset Password</h1>
              <p className="text-sm text-muted-foreground">
                Create a new password for your account
              </p>
            </div>

            {success ? (
              <div className="mb-6 p-4 bg-success/10 border border-success/20 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <Icon name="CheckCircle" size={20} className="text-success flex-shrink-0" />
                  <h3 className="text-success font-medium">Password Reset Successful</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Your password has been reset successfully. You will be redirected to the login page shortly.
                </p>
                <div className="mt-4">
                  <Link to="/admin-login">
                    <Button variant="outline" fullWidth>
                      Go to Login
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {/* Error Message */}
                {error && (
                  <div className="mb-6 p-3 bg-error/10 border border-error/20 rounded-lg flex items-center space-x-2">
                    <Icon name="AlertCircle" size={16} className="text-error flex-shrink-0" />
                    <span className="text-sm text-error">{error}</span>
                  </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-4">
                    <div className="relative">
                      <Input
                        label="New Password"
                        type={passwordVisible ? 'text' : 'password'}
                        name="password"
                        placeholder="Enter your new password"
                        value={formData.password}
                        onChange={handleChange}
                        error={error && error.includes('Password') ? error : ''}
                        required
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-9 text-muted-foreground hover:text-foreground"
                        onClick={togglePasswordVisibility}
                      >
                        <Icon name={passwordVisible ? 'EyeOff' : 'Eye'} size={18} />
                      </button>
                    </div>
                    
                    <div className="relative">
                      <Input
                        label="Confirm Password"
                        type={confirmPasswordVisible ? 'text' : 'password'}
                        name="confirmPassword"
                        placeholder="Confirm your new password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        error={error && error.includes('match') ? error : ''}
                        required
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-9 text-muted-foreground hover:text-foreground"
                        onClick={toggleConfirmPasswordVisibility}
                      >
                        <Icon name={confirmPasswordVisible ? 'EyeOff' : 'Eye'} size={18} />
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="default"
                    size="lg"
                    fullWidth
                    loading={isLoading}
                    disabled={isLoading}
                  >
                    Reset Password
                  </Button>
                </form>

                {/* Back to Login */}
                <div className="mt-6 text-center">
                  <p className="text-sm text-muted-foreground">
                    Remember your password?{' '}
                    <Link to="/admin-login" className="text-primary hover:text-primary/80 transition-smooth">
                      Back to Login
                    </Link>
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <LoginFooter />
    </div>
  );
};

export default ResetPassword;