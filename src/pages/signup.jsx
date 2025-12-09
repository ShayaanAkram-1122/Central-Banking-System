// src/pages/Signup.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { signupUser } from '../api/api';
import '../styles/auth.css';
import logo from '../assets/logo.png';

export default function Signup() {
  const { isAuthenticated, signup } = useAuth();
  const navigate = useNavigate();
  
  // Updated state to include cnic and contactNumber
// Updated state to include accountType and initialBalance (organization removed)
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    cnic: '',
    contactNumber: '',
    email: '',
    password: '',
    confirmPassword: '',
    accountType: '',     // NEW FIELD
    initialBalance: ''   // NEW FIELD
  });

  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const response = await signupUser(formData);
      if (response.success) {
        signup(response.user, response.token);
        navigate('/');
      } else {
        setError(response.message || 'Registration failed');
      }
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
          <div className="auth-logo-box" style={{ background: 'transparent', border: 'none' }}>
             <img src={logo} alt="Logo" style={{ height: '60px' }} />
          </div>
        <h1 className="auth-title text-center">Central Bank System</h1>
        <p className="auth-subtitle text-center mb-6">Create your account</p>
        
        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}

          <div className="auth-form-group">
            <label className="auth-label" htmlFor="name">Full Name</label>
            <input className="auth-input" id="name" name="name" type="text" required 
              value={formData.name} onChange={handleChange} placeholder="Enter your full name" />
          </div>

          <div className="auth-form-group">
            <label className="auth-label" htmlFor="username">Username</label>
            <input className="auth-input" id="username" name="username" type="text" required 
              value={formData.username} onChange={handleChange} placeholder="Choose a username" />
          </div>

          <div className="auth-form-group">
            <label className="auth-label" htmlFor="cnic">CNIC Number</label>
            <input className="auth-input" id="cnic" name="cnic" type="text" required 
              value={formData.cnic} onChange={handleChange} placeholder="12345-1234567-1" />
          </div>

          <div className="auth-form-group">
            <label className="auth-label" htmlFor="contactNumber">Contact Number</label>
            <input className="auth-input" id="contactNumber" name="contactNumber" type="tel" required 
              value={formData.contactNumber} onChange={handleChange} placeholder="+92 300 1234567" />
          </div>

          {/* ---- NEW ACCOUNT TYPE FIELD ---- */}
          <div className="auth-form-group">
            <label className="auth-label" htmlFor="accountType">Account Type</label>
            <select className="auth-input" id="accountType" name="accountType" required
              value={formData.accountType} onChange={handleChange}>
              <option value="">Select Account Type</option>
              <option value="savings">Savings Account</option>
              <option value="current">Current Account</option>
            </select>
          </div>

          {/* ---- NEW INITIAL BALANCE FIELD ---- */}
          <div className="auth-form-group">
            <label className="auth-label" htmlFor="initialBalance">Initial Balance</label>
            <input className="auth-input" id="initialBalance" name="initialBalance" type="number" required
              value={formData.initialBalance} onChange={handleChange} placeholder="Enter opening balance" min="0" />
          </div>

          <div className="auth-form-group">
            <label className="auth-label" htmlFor="email">Email Address</label>
            <input className="auth-input" id="email" name="email" type="email" required 
              value={formData.email} onChange={handleChange} placeholder="Enter your email" />
          </div>

          <div className="auth-form-group">
            <label className="auth-label" htmlFor="password">Password</label>
            <input className="auth-input" id="password" name="password" type="password" required 
              value={formData.password} onChange={handleChange} placeholder="Create a password" />
          </div>

          <div className="auth-form-group">
            <label className="auth-label" htmlFor="confirmPassword">Confirm Password</label>
            <input className="auth-input" id="confirmPassword" name="confirmPassword" type="password" required 
              value={formData.confirmPassword} onChange={handleChange} placeholder="Confirm your password" />
          </div>

          <button type="submit" disabled={loading} className="btn-auth">
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>


        <p className="switch">
          Already have an account? <Link to="/login">Sign in instead</Link>
        </p>
      </div>
    </div>
  );
}