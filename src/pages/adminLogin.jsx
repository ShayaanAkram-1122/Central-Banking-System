// src/pages/AdminLogin.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminLogin } from '../api/api';
import '../styles/auth.css';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await adminLogin(formData.email, formData.password);
      
      if (response.success) {
        if (response.token) {
          localStorage.setItem('token', response.token);
          localStorage.setItem('admin', JSON.stringify(response.admin));
          // Update auth context with admin data
          login(response.admin, response.token);
          alert("Welcome, Administrator.");
          navigate('/admin/dashboard'); // Navigate to admin dashboard
        } else {
          alert("Login successful but no token received. Please try again.");
        }
      } else {
        alert(response.message || "Invalid credentials");
      }
    } catch (error) {
      // Better error handling - check if it's an API error with a message
      const errorMessage = error.message || (error.response?.data?.message) || "Login failed";
      alert(errorMessage);
      console.error('Admin login error:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        
        <div className="auth-header">
          <span className="admin-badge">Restricted Access</span>
          <div className="auth-logo-box" style={{borderColor: '#ef4444', color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)'}}>
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
          </div>
          <h1 className="auth-title">Admin Portal</h1>
          <p className="auth-subtitle">Secure login for system administrators</p>
        </div>

        <form onSubmit={handleSubmit}>
          
          <div className="auth-form-group">
            <label className="auth-label">Email Address</label>
            <input 
              type="email" 
              name="email" 
              className="auth-input" 
              placeholder="admin@centralbank.com"
              value={formData.email} 
              onChange={handleChange} 
              required 
            />
          </div>

          <div className="auth-form-group">
            <label className="auth-label">Password</label>
            <input 
              type="password" 
              name="password" 
              className="auth-input" 
              placeholder="••••••••"
              value={formData.password} 
              onChange={handleChange} 
              required 
            />
          </div>

          <button type="submit" className="btn-auth" style={{background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', color: 'white'}}>
            {loading ? 'Verifying Credentials...' : 'Access Control Panel'}
          </button>

        </form>

        <div className="auth-footer">
          <p>Not an admin? <Link to="/login" className="auth-link">Return to User Login</Link></p>
          <p className="mt-2"><Link to="/admin/signup" className="auth-link" style={{color: '#f87171'}}>Register new Admin</Link></p>
        </div>

      </div>
    </div>
  );
}