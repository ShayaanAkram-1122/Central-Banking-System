// src/pages/AdminSignup.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminSignup } from '../api/api';
import '../styles/auth.css';

export default function AdminSignup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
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
      const response = await adminSignup(formData.name, formData.email, formData.password);
      if (response.success) {
        alert("Admin Account Created Successfully");
        navigate('/admin/login');
      } else {
        alert(response.message || "Signup failed");
      }
    } catch (error) {
      const errorMessage = error.message || (error.response?.data?.message) || "Signup failed";
      alert(errorMessage);
      console.error('Admin signup error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        
        <div className="auth-header">
          <span className="admin-badge">New Administrator</span>
          <div className="auth-logo-box" style={{borderColor: '#ef4444', color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)'}}>
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/></svg>
          </div>
          <h1 className="auth-title">Create Admin ID</h1>
          <p className="auth-subtitle">Register a new system controller</p>
        </div>

        <form onSubmit={handleSubmit}>
          
          <div className="auth-form-group">
            <label className="auth-label">Full Name</label>
            <input 
              type="text" 
              name="name" 
              className="auth-input" 
              placeholder="Officer Name"
              value={formData.name} 
              onChange={handleChange} 
              required 
            />
          </div>

          <div className="auth-form-group">
            <label className="auth-label">Official Email</label>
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
              placeholder="Strong password"
              value={formData.password} 
              onChange={handleChange} 
              required 
            />
          </div>

          <button type="submit" className="btn-auth" style={{background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', color: 'white'}}>
            {loading ? 'Authorizing...' : 'Register Admin'}
          </button>

        </form>

        <div className="auth-footer">
          <p>Already have an ID? <Link to="/admin/login" className="auth-link" style={{color: '#f87171'}}>Login here</Link></p>
        </div>

      </div>
    </div>
  );
}