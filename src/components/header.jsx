// src/components/Header.jsx
import React from 'react';
import '../styles/main.css'; // Ensure CSS is imported

export default function Header({ title }) {
  return (
    <div className="header-glass">
      <div className="header-content">
        
        {/* Page Title */}
        <h1 className="header-title">{title}</h1>
        
        {/* Right Side Tools */}
        <div className="flex items-center gap-4">
          {/* System Status Badge */}
          <div className="status-badge">
            <div className="status-dot"></div>
            <span>System Operational</span>
          </div>
        </div>
        
      </div>
    </div>
  );
}