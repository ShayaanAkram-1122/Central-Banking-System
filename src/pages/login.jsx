// src/pages/Login.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../api/api'; 
import '../styles/auth.css';
import logo from '../assets/logo.png';

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await loginUser(formData.email, formData.password);
      if (response.success) {
        login(response.user, response.token);
        navigate('/');
      } else {
        setError(response.message || 'Invalid email or password');
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        
        {/* Header */}
        <div className="auth-header">
          <div className="auth-logo-box" style={{ background: 'transparent', border: 'none' }}>
             <img src={logo} alt="Logo" style={{ height: '60px' }} />
          </div>
          <h1 className="auth-title">Central Bank System</h1>
          <p className="auth-subtitle">Sign in to your account</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          {error && (
            <div className="mb-4 p-3 rounded bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
              {error}
            </div>
          )}

          <div className="auth-form-group">
            <label className="auth-label">Email Address</label>
            <input 
              type="email" 
              name="email" 
              className="auth-input" 
              placeholder="Enter your email"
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
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required 
            />
          </div>

          {/* --- FIXED REMEMBER ME SECTION --- */}
          <div className="auth-options-row">
            <label className="auth-checkbox-label">
              <input type="checkbox" className="auth-checkbox" />
              <span>Remember me</span>
            </label>
            
            <Link to="/forgot-password" className="auth-forgot-link">
              Forgot password?
            </Link>
          </div>

          <button type="submit" className="btn-auth" disabled={loading}>
            {loading ? 'Signing in...' : 'SIGN IN'}
          </button>
        </form>

        {/* Footer Links */}
        <div className="auth-footer">
          <p>Don't have an account? <Link to="/signup" className="auth-link">Create new account</Link></p>
          
          {/* Fixed Admin Link Visibility */}
          <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <Link to="/admin/login" className="auth-admin-link">
              <span>Authorized Staff: <strong>Admin Login</strong></span>
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
}