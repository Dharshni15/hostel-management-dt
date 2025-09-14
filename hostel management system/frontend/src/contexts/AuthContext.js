import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { clearCorruptedStorage } from '../utils/clearStorage';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Initialize token with validation
  const initToken = () => {
    // Clear any corrupted storage first
    const wasCorrupted = clearCorruptedStorage();
    if (wasCorrupted) {
      console.log('Corrupted localStorage data cleared');
    }
    
    const storedToken = localStorage.getItem('token');
    if (!storedToken || storedToken === 'null' || storedToken === 'undefined' || storedToken.trim() === '') {
      return null;
    }
    return storedToken;
  };
  
  const [token, setToken] = useState(initToken());

  // Configure axios defaults and interceptors
  useEffect(() => {
    if (token && token !== 'null' && token !== 'undefined' && token.trim() !== '') {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
      // Clean up invalid tokens from localStorage
      if (token === 'null' || token === 'undefined' || token === '') {
        localStorage.removeItem('token');
        setToken(null);
      }
    }

    // Add response interceptor to handle token errors globally
    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401 && token) {
          console.log('Token invalid, logging out user');
          logout();
        }
        return Promise.reject(error);
      }
    );

    // Cleanup interceptor on unmount
    return () => {
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, [token]);

  // Check if user is logged in on app start
  useEffect(() => {
    const checkAuth = async () => {
      if (token && token !== 'null' && token !== 'undefined' && token.trim() !== '') {
        try {
          const response = await axios.get('http://localhost:5001/api/auth/me');
          setUser(response.data.user);
        } catch (error) {
          console.error('Auth check failed:', error);
          // Handle specific token errors
          if (error.response?.status === 401) {
            console.log('Token invalid or expired, logging out');
            logout();
          }
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, [token]);

  const login = async (email, password) => {
    try {
      console.log('AuthContext: Attempting login for:', email);
      const response = await axios.post('http://localhost:5001/api/auth/login', { email, password });
      console.log('AuthContext: Login response:', response.data);
      
      if (response.data.success) {
        const { token, user } = response.data;
        localStorage.setItem('token', token);
        setToken(token);
        setUser(user);
        setLoading(false);
        console.log('AuthContext: Login successful, user set:', user);
        return { success: true };
      }
      return { success: false, message: response.data.message };
    } catch (error) {
      console.error('AuthContext: Login error:', error);
      setLoading(false);
      return { success: false, message: error.response?.data?.message || 'Login failed' };
    }
  };

  const register = async (userData) => {
    try {
      console.log('AuthContext: Attempting registration for:', userData.email);
      const response = await axios.post('http://localhost:5001/api/auth/register', userData);
      console.log('AuthContext: Registration response:', response.data);
      
      if (response.data.success) {
        const { token, user } = response.data;
        localStorage.setItem('token', token);
        setToken(token);
        setUser(user);
        setLoading(false);
        console.log('AuthContext: Registration successful, user set:', user);
        return { success: true };
      }
      return { success: false, message: response.data.message };
    } catch (error) {
      console.error('AuthContext: Registration error:', error);
      setLoading(false);
      return { success: false, message: error.response?.data?.message || 'Registration failed' };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user'); // Clear any cached user data
    delete axios.defaults.headers.common['Authorization'];
    console.log('User logged out and tokens cleared');
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await axios.put('http://localhost:5001/api/auth/profile', profileData);
      setUser(response.data.user);
      return { success: true, user: response.data.user };
    } catch (error) {
      const message = error.response?.data?.message || 'Profile update failed';
      return { success: false, message };
    }
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
