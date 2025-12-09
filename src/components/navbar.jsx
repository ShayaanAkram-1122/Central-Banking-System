// src/components/Navbar.jsx
import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/main.css'; 
import logo from '../assets/logo.png';

// Updated Navigation Links for Retail Banking features
const navigation = [
  { name: 'Dashboard', href: '/' },
  { name: 'Account Info', href: '/account' },
  { name: 'Funds Transfer', href: '/transactions' },
  { name: 'Debit Card', href: '/card' },
  { name: 'Registered Banks', href: '/banks' },
  { name: 'Support', href: '/support'}
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  // State for dropdown visibility
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  // Ref to detect clicks outside the dropdown
  const dropdownRef = useRef(null);

  const handleLogout = () => {
    setIsDropdownOpen(false);
    logout();
    navigate('/login');
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownRef]);

  // Helper to get initials for Avatar
  const getInitials = (name) => {
    if (!name) return 'CB';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <nav className="navbar-glass">
      <div className="navbar-container">

        {/* LEFT - Logo Image + Text */}
        <div className="nav-brand">
          <img src={logo} alt="Central Bank Logo" className="nav-logo-image" />
          <span>Central Bank</span>
        </div>

        {/* CENTER - Navigation Links */}
        <div className="nav-menu">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              end
              className={({ isActive }) =>
                isActive ? 'nav-link active-link' : 'nav-link'
              }
            >
              {item.name}
            </NavLink>
          ))}
        </div>

        {/* RIGHT - Profile Dropdown or Login */}
        <div className="nav-actions">
          
          {user ? (
            // DROPDOWN CONTAINER
            <div className="profile-dropdown-container" ref={dropdownRef}>
              
              {/* Trigger Button (Avatar + Name) */}
              <button 
                className="profile-trigger" 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <div className="text-right hidden sm:block">
                  <span className="block text-sm font-semibold text-white">
                    {user.name}
                  </span>
                </div>
                <div className="profile-avatar">
                  {getInitials(user.name)}
                </div>
                {/* Small chevron arrow */}
                <svg 
                  className={`w-4 h-4 text-gray-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} 
                  fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* The Dropdown Menu */}
              <div className={`dropdown-menu ${isDropdownOpen ? 'is-open' : ''}`}>
                
                {/* Header inside dropdown for mobile view context */}
                <div className="dropdown-header">
                  <span className="dropdown-user-name">{user.name}</span>
                  <span className="dropdown-user-role">{user.organization}</span>
                </div>

                {/* Menu Items */}
                <button 
                  className="dropdown-item"
                  onClick={() => navigate('/profile')} 
                >
                  <span>👤 Profile Settings</span>
                </button>
                
                <button 
                  className="dropdown-item logout-btn" 
                  onClick={handleLogout}
                >
                  <span>🚪 Logout</span>
                </button>
              </div>

            </div>
          ) : (
            // Login Button (if not logged in)
            <NavLink to="/login" className="btn-login">
              Login
            </NavLink>
          )}

        </div>

      </div>
    </nav>
  );
}