// src/context/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user or admin is logged in from localStorage
    const storedUser = localStorage.getItem('user');
    const storedAdmin = localStorage.getItem('admin');
    const token = localStorage.getItem('token');
    
    if (token) {
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (error) {
          console.error('Error parsing stored user:', error);
          localStorage.removeItem('user');
          localStorage.removeItem('token');
        }
      } else if (storedAdmin) {
        try {
          // Set admin as user for auth context compatibility
          setUser(JSON.parse(storedAdmin));
        } catch (error) {
          console.error('Error parsing stored admin:', error);
          localStorage.removeItem('admin');
          localStorage.removeItem('token');
        }
      }
    }
    setLoading(false);
  }, []);

  const login = (userData, token) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    if (token) {
      localStorage.setItem('token', token);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('admin');
    localStorage.removeItem('token');
  };

  const signup = (userData, token) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    if (token) {
      localStorage.setItem('token', token);
    }
  };

  // Check authentication from localStorage directly to ensure it's always current
  const checkAuth = () => {
    const token = localStorage.getItem('token');
    const hasUser = !!localStorage.getItem('user');
    const hasAdmin = !!localStorage.getItem('admin');
    return !!(token && (hasUser || hasAdmin));
  };

  const value = {
    user,
    login,
    logout,
    signup,
    isAuthenticated: checkAuth(),
    isAdmin: !!localStorage.getItem('admin') && !!localStorage.getItem('token'),
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

