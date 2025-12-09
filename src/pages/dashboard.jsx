// src/pages/Dashboard.jsx
import React from 'react';
import Layout from '../components/layout';
import '../styles/main.css';
import logo from '../assets/logo.png';

export default function Dashboard() {
  return (
    <Layout title="Dashboard">
      <div className="dashboard-container">
        <div className="welcome-card">
          
          <div className="dashboard-header-container">
            <img 
              src={logo} 
              alt="Central Bank Logo" 
              className="dashboard-logo" 
            />
            <h1 className="dashboard-title">
              Welcome to the Central Bank System
            </h1>
          </div>
          
          <p className="dashboard-subtitle">
            Manage monetary policies, monitor financial stability, and access 
            real-time economic insights — all in one secure platform.
          </p>

          {/* Features Grid */}
          <div className="features-grid">
            
            {/* Card 1 */}
            <div className="feature-card">
              <h3 className="feature-title">
                <span className="check-icon">✔</span> Real-time Monitoring
              </h3>
              <p className="feature-desc">
                Track national reserves, money supply, and policy indicators with live data feeds.
              </p>
            </div>

            {/* Card 2 */}
            <div className="feature-card">
              <h3 className="feature-title">
                <span className="check-icon">✔</span> Banking Network
              </h3>
              <p className="feature-desc">
                Supervise all connected commercial banks and audit transaction flows in the network.
              </p>
            </div>

            {/* Card 3 */}
            <div className="feature-card">
              <h3 className="feature-title">
                <span className="check-icon">✔</span> Secure System
              </h3>
              <p className="feature-desc">
                Enterprise-grade authentication, encrypted communication, and role-based access control.
              </p>
            </div>

            {/* Card 4 */}
            <div className="feature-card">
              <h3 className="feature-title">
                <span className="check-icon">✔</span> Policy Tools
              </h3>
              <p className="feature-desc">
                Set interest rates, analyze inflation trends, and automate financial policy triggers.
              </p>
            </div>

          </div>
        </div>
      </div>
    </Layout>
  );
}