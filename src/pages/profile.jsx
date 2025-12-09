// src/pages/Profile.jsx
import React, { useState } from 'react';
import Layout from '../components/layout';
import { useAuth } from '../context/AuthContext';
import '../styles/main.css';

export default function Profile() {
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState('details');
  const [isEditing, setIsEditing] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '+1 (555) 000-0000',
    address: '123 Banking Street, Finance City',
    organization: user?.organization || 'Central Bank Member',
    username: user?.username || 'user_cb',
    twoFactor: true,
    emailNotifs: true,
    smsNotifs: false
  });

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setIsEditing(false);
    setSuccessMsg('Profile updated successfully.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <Layout title="Profile Settings">
      <div className="dashboard-container" style={{ padding: 0, background: 'transparent' }}>
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 border-b border-[#233554] pb-4">
          <div>
            <h2 className="dashboard-title">My Profile</h2>
            <p className="dashboard-subtitle text-left m-0">Manage your personal information and security settings.</p>
          </div>
        </div>

        {/* Success Alert */}
        {successMsg && (
          <div className="mb-6 animate-fadeIn success-message-box">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
            <span className="font-medium text-sm">{successMsg}</span>
          </div>
        )}

        <div className="profile-grid-layout items-start">
          
          {/* --- LEFT COLUMN: SIDEBAR --- */}
          <div className="profile-card-sidebar">
            {/* Cover Image */}
            <div className="profile-cover-gradient"></div>
            
            {/* Avatar & Info */}
            <div className="profile-avatar-xl-container">
              <div className="profile-avatar-xl shadow-lg">
                {user ? user.name.charAt(0) : 'U'}
              </div>
            </div>

            <div className="text-center px-6 mb-8">
              <h3 className="text-xl font-bold text-white tracking-tight">{formData.fullName}</h3>
              <p className="text-sm text-[#64ffda] font-medium uppercase tracking-wide mt-1">
                {formData.organization}
              </p>
              <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#0a192f] border border-[#233554]">
                <span className="w-2 h-2 rounded-full bg-gray-400"></span>
                <span className="text-xs text-gray-400">Member since 2023</span>
              </div>
            </div>

            {/* Menu Buttons */}
            <div className="border-t border-[#233554] py-2">
              <button 
                onClick={() => setActiveTab('details')}
                className={`profile-menu-btn ${activeTab === 'details' ? 'active' : ''}`}
              >
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                Personal Information
              </button>
              <button 
                onClick={() => setActiveTab('security')}
                className={`profile-menu-btn ${activeTab === 'security' ? 'active' : ''}`}
              >
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                Login & Security
              </button>
              <button 
                onClick={() => setActiveTab('preferences')}
                className={`profile-menu-btn ${activeTab === 'preferences' ? 'active' : ''}`}
              >
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
                Notifications
              </button>
            </div>
          </div>

          {/* --- RIGHT COLUMN: CONTENT --- */}
          <div className="welcome-card h-full min-h-[500px]">
            
            {/* TAB 1: PERSONAL DETAILS */}
            {activeTab === 'details' && (
              <form onSubmit={handleSave} className="animate-fadeIn">
                
                {/* Header Row with Edit Button */}
                <div className="flex justify-between items-start mb-8 border-b border-[#233554] pb-6">
                  <div>
                    <h3 className="text-xl font-bold text-white">Personal Details</h3>
                    <p className="text-sm text-gray-400 mt-1">View and update your verified profile information.</p>
                  </div>
                  
                  {!isEditing ? (
                    <button 
                      type="button" 
                      onClick={() => setIsEditing(true)}
                      className="edit-btn-ghost"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                      Edit Details
                    </button>
                  ) : (
                    <div className="form-actions-row">
                      <button type="button" onClick={() => setIsEditing(false)} className="btn-cancel">
                        Cancel
                      </button>
                      <button type="submit" className="btn-glow py-2 px-4 text-xs">
                        Save Changes
                      </button>
                    </div>
                  )}
                </div>

                {/* Form Fields Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  <div className="input-group">
                    <label className="premium-label">Full Name</label>
                    <input 
                      type="text" 
                      name="fullName"
                      disabled={!isEditing}
                      className={`premium-input ${!isEditing ? 'opacity-70 cursor-not-allowed border-transparent bg-[#0a192f]' : ''}`}
                      value={formData.fullName}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="input-group">
                    <label className="premium-label">Username</label>
                    <input 
                      type="text" 
                      disabled
                      className="premium-input opacity-70 cursor-not-allowed border-transparent bg-[#0a192f]"
                      value={formData.username}
                    />
                  </div>

                  <div className="input-group">
                    <label className="premium-label">Email Address</label>
                    <input 
                      type="email" 
                      name="email"
                      disabled={!isEditing}
                      className={`premium-input ${!isEditing ? 'opacity-70 cursor-not-allowed border-transparent bg-[#0a192f]' : ''}`}
                      value={formData.email}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="input-group">
                    <label className="premium-label">Phone Number</label>
                    <input 
                      type="text" 
                      name="phone"
                      disabled={!isEditing}
                      className={`premium-input ${!isEditing ? 'opacity-70 cursor-not-allowed border-transparent bg-[#0a192f]' : ''}`}
                      value={formData.phone}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="input-group md:col-span-2">
                    <label className="premium-label">Organization</label>
                    <input 
                      type="text" 
                      name="organization"
                      disabled={!isEditing}
                      className={`premium-input ${!isEditing ? 'opacity-70 cursor-not-allowed border-transparent bg-[#0a192f]' : ''}`}
                      value={formData.organization}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="input-group md:col-span-2">
                    <label className="premium-label">Address</label>
                    <textarea 
                      name="address"
                      rows="3"
                      disabled={!isEditing}
                      className={`premium-input ${!isEditing ? 'opacity-70 cursor-not-allowed border-transparent bg-[#0a192f] resize-none' : ''}`}
                      value={formData.address}
                      onChange={handleInputChange}
                    ></textarea>
                  </div>

                </div>
              </form>
            )}

            {/* --- TAB 2: SECURITY --- */}
            {activeTab === 'security' && (
              <div className="animate-fadeIn">
                <h3 className="text-xl font-bold text-white mb-6 border-b border-[#233554] pb-4">Login & Security</h3>
                
                <div className="space-y-6">
                  
                  {/* Password Change */}
                  <div className="flex items-center justify-between p-4 bg-[#0a192f] border border-[#233554] rounded-lg">
                    <div>
                      <h5 className="text-white font-bold text-sm">Change Password</h5>
                      <p className="text-gray-400 text-xs mt-1">Update your password regularly to stay safe.</p>
                    </div>
                    <button className="px-4 py-2 text-sm border border-[#64ffda] text-[#64ffda] rounded-lg hover:bg-[rgba(100,255,218,0.1)] transition-all">
                      Update
                    </button>
                  </div>

                  {/* 2FA Toggle */}
                  <div className="flex items-center justify-between p-4 bg-[#0a192f] border border-[#233554] rounded-lg">
                    <div>
                      <h5 className="text-white font-bold text-sm">Two-Factor Authentication</h5>
                      <p className="text-gray-400 text-xs mt-1">Secure your account with 2FA via SMS/Email.</p>
                    </div>
                    <div>
                      <input 
                        type="checkbox" 
                        name="twoFactor"
                        className="switch-checkbox"
                        checked={formData.twoFactor}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  {/* Sessions */}
                  <div className="mt-8">
                    <h5 className="text-white font-bold text-sm mb-3">Active Sessions</h5>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm text-gray-300">
                        <div className="flex items-center gap-2">
                           <div className="w-2 h-2 rounded-full bg-green-500"></div>
                           <span>Chrome on Windows (Current)</span>
                        </div>
                        <span className="text-xs text-gray-500">Faisalabad, PK</span>
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-300">
                        <div className="flex items-center gap-2">
                           <div className="w-2 h-2 rounded-full bg-gray-600"></div>
                           <span>iPhone 14 App</span>
                        </div>
                        <span className="text-xs text-gray-500">Last active: 2h ago</span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* --- TAB 3: PREFERENCES --- */}
            {activeTab === 'preferences' && (
              <div className="animate-fadeIn">
                <h3 className="text-xl font-bold text-white mb-6 border-b border-[#233554] pb-4">Notification Preferences</h3>
                
                <div className="space-y-4">
                  
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <h5 className="text-white font-bold text-sm">Email Notifications</h5>
                      <p className="text-gray-400 text-xs">Receive updates about your account activity.</p>
                    </div>
                    <input 
                      type="checkbox" 
                      name="emailNotifs"
                      className="switch-checkbox"
                      checked={formData.emailNotifs}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="flex items-center justify-between py-2 border-t border-[#233554]">
                    <div>
                      <h5 className="text-white font-bold text-sm">SMS Alerts</h5>
                      <p className="text-gray-400 text-xs">Get text messages for transactions over $500.</p>
                    </div>
                    <input 
                      type="checkbox" 
                      name="smsNotifs"
                      className="switch-checkbox"
                      checked={formData.smsNotifs}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="flex items-center justify-between py-2 border-t border-[#233554]">
                    <div>
                      <h5 className="text-white font-bold text-sm">Marketing Offers</h5>
                      <p className="text-gray-400 text-xs">Receive news about new features and products.</p>
                    </div>
                    <input 
                      type="checkbox" 
                      className="switch-checkbox"
                      // defaulted to off
                    />
                  </div>

                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </Layout>
  );
}