// src/components/Layout.jsx
import React from 'react';
import Navbar from './navbar';
import Header from './header';
import '../styles/main.css'; // Ensure CSS is imported

export default function Layout({ children, title }) {
  return (
    <div className="app-layout">
      {/* Navigation Bar */}
      <Navbar />
      
      {/* Page Header */}
      <Header title={title} />
      
      {/* Main Content Area */}
      <main className="main-content-wrapper">
        {children}
      </main>
    </div>
  );
}