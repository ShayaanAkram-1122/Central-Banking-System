// src/pages/ForgotPassword.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/auth.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [step, setStep] = useState(1); // 1 = check email, 2 = reset password
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // 1️⃣ CHECK IF EMAIL EXISTS
  const checkEmail = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');

    try {
      const res = await fetch(`${API_BASE_URL}/forgot-password/check-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      const data = await res.json();

      if (data.success) {
        setMsg("Email found! Please enter your new password.");
        setUserId(data.userId);
        setStep(2);
      } else {
        setMsg(data.message);
      }
    } catch (err) {
      setMsg("Server error. Try again.");
    }

    setLoading(false);
  };

  // 2️⃣ RESET PASSWORD
  const resetPassword = async (e) => {
    e.preventDefault();
    setMsg('');

    if (newPassword !== confirmPassword) {
      setMsg("Passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setMsg("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/forgot-password/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, newPassword })
      });

      const data = await res.json();

      if (data.success) {
        setMsg("Password updated successfully! You can now login.");
        setStep(3);
      } else {
        setMsg(data.message);
      }
    } catch (err) {
      setMsg("Server error. Try again.");
    }

    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="title">Reset Password</h1>

        {msg && (
          <div
            className="error-message"
            style={{
              backgroundColor: msg.includes("success") ? "#d4edda" : "#f8d7da",
              color: msg.includes("success") ? "#155724" : "#721c24",
              border: msg.includes("success")
                ? "1px solid #c3e6cb"
                : "1px solid #f5c6cb"
            }}
          >
            {msg}
          </div>
        )}

        {/* STEP 1: ENTER EMAIL */}
        {step === 1 && (
          <form className="auth-form" onSubmit={checkEmail}>
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <button type="submit" className="btn" disabled={loading}>
              {loading ? "Checking..." : "Check Email"}
            </button>
          </form>
        )}

        {/* STEP 2: NEW PASSWORD */}
        {step === 2 && (
          <form className="auth-form" onSubmit={resetPassword}>
            <label>New Password</label>
            <input
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />

            <label>Confirm Password</label>
            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <button type="submit" className="btn" disabled={loading}>
              {loading ? "Updating..." : "Reset Password"}
            </button>
          </form>
        )}

        {step === 3 && (
          <p className="switch">
            <Link to="/login">Click here to login</Link>
          </p>
        )}

        <p className="switch">
          <Link to="/login">Back to Login</Link>
        </p>
      </div>
    </div>
  );
}
