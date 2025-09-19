import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

// Create the authentication context
const AuthContext = createContext();

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Authentication provider component
export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Function to refresh the access token
  const refreshToken = useCallback(async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/auth/refresh`, {
        method: 'POST',
        credentials: 'include'
      });
      
      if (!response.ok) {
        console.log('Token refresh response not OK:', response.status);
        // Don't throw error, just return null
        return null;
      }
      
      const data = await response.json();
      return data.token;
    } catch (err) {
      console.error('Token refresh error:', err);
      // Don't throw error, just return null
      return null;
    }
  }, []);

  // Check if user is already logged in on component mount
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        setLoading(true);
        
        // Try to get user data with existing token
        try {
          const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/auth/me`, {
            method: 'GET',
            credentials: 'include'
          });
          
          if (response.ok) {
            const { admin } = await response.json();
            setCurrentUser({
              id: admin.id,
              username: admin.username,
              name: admin.full_name,
              email: admin.email,
              role: admin.role,
              profileImage: admin.profile_image
            });
            return;
          }
          
          // If 401 error, try to refresh the token
          if (response.status === 401) {
            try {
              const newToken = await refreshToken();
              
              // Only retry if token refresh was successful
              if (newToken) {
                // Try again with the new token
                const retryResponse = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/auth/me`, {
                  method: 'GET',
                  credentials: 'include'
                });
                
                if (retryResponse.ok) {
                  const { admin } = await retryResponse.json();
                  setCurrentUser({
                    id: admin.id,
                    username: admin.username,
                    name: admin.full_name,
                    email: admin.email,
                    role: admin.role,
                    profileImage: admin.profile_image
                  });
                  return;
                }
              } else {
                console.log('Token refresh returned null, proceeding to login page');
              }
            } catch (refreshError) {
              console.error('Failed to refresh token:', refreshError);
              // Continue to cleanup
            }
          }
        } catch (err) {
          console.error('Auth status check error:', err);
        }
        
        // If we get here, authentication failed
        localStorage.removeItem('authToken'); // Remove legacy token if exists
        setCurrentUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuthStatus();
  }, [refreshToken]);

  // Login function
  const login = async (credentials) => {
    setError('');
    setLoading(true);
    
    try {
      console.log('Login attempt with:', { username: credentials.username, password: '***' });
      const apiUrl = `${import.meta.env.VITE_API_URL || ''}/api/auth/login`;
      
      if (!credentials.username || !credentials.password) {
        throw new Error('Username and password are required');
      }
      
      const requestOptions = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: credentials.username,
          password: credentials.password
        }),
        credentials: 'include' // Important for cookies
      };
      
      const response = await fetch(apiUrl, requestOptions);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Login failed');
      }
      
      const responseData = await response.json();
      const { admin, token } = responseData;
      
      // Store token in localStorage for backward compatibility
      // In the new system, we primarily use HTTP-only cookies
      if (token) {
        localStorage.setItem('authToken', token);
      }
      
      // Update state
      setCurrentUser({
        id: admin.id,
        username: admin.username,
        name: admin.full_name,
        email: admin.email,
        role: admin.role,
        profileImage: admin.profile_image
      });
      
      // Navigate to dashboard
      navigate('/admin-dashboard');
      
      return { success: true };
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Failed to login');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      // Call the logout API endpoint
      await fetch(`${import.meta.env.VITE_API_URL || ''}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Always clear local storage and state, even if API call fails
      localStorage.removeItem('authToken'); // Remove legacy token if exists
      setCurrentUser(null);
      navigate('/admin-login');
    }
  };

  // Update user profile
  const updateProfile = async (profileData) => {
    try {
      if (!currentUser) {
        throw new Error('Not authenticated');
      }
      
      const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          full_name: profileData.name,
          email: profileData.email,
          phone: profileData.phone
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update profile');
      }
      
      const { admin } = await response.json();
      
      setCurrentUser(prev => ({
        ...prev,
        name: admin.full_name,
        email: admin.email,
        phone: admin.phone,
        profileImage: admin.profile_image
      }));
      
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Change password
  const changePassword = async (passwordData) => {
    try {
      if (!currentUser) {
        throw new Error('Not authenticated');
      }
      
      const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          current_password: passwordData.currentPassword,
          new_password: passwordData.newPassword
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to change password');
      }
      
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Function to handle API requests with token refresh capability
  const apiRequest = useCallback(async (url, options = {}) => {
    try {
      // Ensure credentials are included for cookies
      const requestOptions = {
        ...options,
        credentials: 'include'
      };
      
      // Make the initial request
      let response = await fetch(url, requestOptions);
      
      // If unauthorized, try to refresh the token and retry
      if (response.status === 401) {
        try {
          await refreshToken();
          // Retry the request with the new token
          response = await fetch(url, requestOptions);
        } catch (refreshError) {
          console.error('Token refresh failed during API request:', refreshError);
          // If refresh fails, logout the user
          logout();
          throw new Error('Your session has expired. Please log in again.');
        }
      }
      
      // Check if the response is ok
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(errorData.message || `Request failed with status ${response.status}`);
      }
      
      // Parse and return JSON data
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API request error:', error);
      throw error;
    }
  }, [refreshToken, logout]);

  const value = {
    currentUser,
    loading,
    error,
    login,
    logout,
    updateProfile,
    changePassword,
    apiRequest
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Export the context and provider together
export { AuthContext };
// No default export to avoid Fast Refresh issues