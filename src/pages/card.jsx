// src/pages/DebitCard.jsx
import React, { useState } from 'react';
import Layout from '../components/layout';
import { useAuth } from '../context/AuthContext';
import '../styles/main.css';

export default function DebitCard() {
  const { user } = useAuth();
  
  // Card States
  const [isFlipped, setIsFlipped] = useState(false);
  const [isFrozen, setIsFrozen] = useState(false);
  const [showCVV, setShowCVV] = useState(false);

  // Mock Card Data
  const cardData = {
    number: "4829 1102 3881 9012",
    expiry: "09/28",
    cvv: "892",
    holder: user ? user.name.toUpperCase() : "YOUR NAME"
  };

  return (
    <Layout title="Debit Card Management">
      <div className="dashboard-container" style={{ padding: 0, background: 'transparent' }}>
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="dashboard-title">My Physical Card</h2>
            <p className="dashboard-subtitle">Manage your card security and limits.</p>
          </div>
          
          <div className="flex items-center gap-2 px-4 py-2 bg-[#112240] rounded-lg border border-[#233554]">
            <div className={`w-3 h-3 rounded-full ${isFrozen ? 'bg-red-500' : 'bg-green-500 animate-pulse'}`}></div>
            <span className="text-sm font-semibold text-gray-300">
              Status: <span className={isFrozen ? 'text-red-400' : 'text-green-400'}>{isFrozen ? 'Frozen' : 'Active'}</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          
          {/* LEFT: THE 3D CARD DISPLAY */}
          <div className="flex flex-col items-center">
            
            {/* The 3D Scene */}
            <div className="card-scene" onClick={() => setIsFlipped(!isFlipped)}>
              <div className={`card-object ${isFlipped ? 'is-flipped' : ''}`}>
                
                {/* --- FRONT FACE --- */}
                <div className="card-face card-face-front">
                  {/* Frozen Effect Overlay */}
                  {isFrozen && (
                    <div className="card-frozen-overlay">
                      <div className="text-center">
                        <svg className="w-12 h-12 text-white/80 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                        <span className="text-white font-bold tracking-widest uppercase">Card Frozen</span>
                      </div>
                    </div>
                  )}

                  {/* Top: Logo & Chip */}
                  <div className="flex justify-between items-start">
                    <div className="emv-chip"></div>
                    <span className="text-white font-bold italic tracking-wide text-lg">Central Bank</span>
                  </div>

                  {/* Middle: Card Number */}
                  <div className="mt-8">
                    <p className="text-2xl md:text-3xl font-mono text-white tracking-widest drop-shadow-md">
                      {isFrozen ? "•••• •••• •••• ••••" : cardData.number}
                    </p>
                  </div>

                  {/* Bottom: Details */}
                  <div className="flex justify-between items-end mt-4">
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">Card Holder</p>
                      <p className="text-sm font-bold text-white tracking-wide">{cardData.holder}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1 text-right">Expires</p>
                      <p className="text-sm font-bold text-white tracking-wide">{cardData.expiry}</p>
                    </div>
                    {/* Visa Logo (SVG) */}
                    <div className="ml-4">
                      <svg className="w-12 h-8" viewBox="0 0 48 32" fill="none">
                        <path d="M19.346 0.814002H13.126C12.724 0.814002 12.358 1.054 12.21 1.43L8.00602 21.644L11.534 21.644L19.346 0.814002Z" fill="white"/>
                        <path d="M25.768 0.814002H22.042C21.144 0.814002 20.354 1.354 20.016 2.164L14.472 15.688L17.756 15.688L18.45 13.738H23.18L23.636 15.688H26.85L25.768 0.814002ZM19.462 10.996L20.89 6.84401L22.258 10.996H19.462Z" fill="white"/>
                        <path d="M33.742 0.814002H30.418C29.584 0.814002 28.844 1.288 28.514 2.05L24.364 21.644H27.994L28.766 17.584H36.31L36.634 21.644H40.16L36.43 3.658C36.084 2.016 34.986 0.814002 33.742 0.814002ZM31.114 6.64401C31.114 6.64401 32.22 6.64401 32.616 6.64401C33.196 6.64401 33.64 6.94401 33.64 7.64401C33.64 8.64401 32.556 8.64401 32.096 8.64401H31.114V6.64401Z" fill="white"/>
                      </svg>
                    </div>
                  </div>
                </div>

                {/* --- BACK FACE --- */}
                <div className="card-face card-face-back">
                  {/* Frozen Effect Overlay (Back) */}
                  {isFrozen && <div className="card-frozen-overlay"></div>}
                  
                  <div className="magnetic-strip"></div>
                  
                  <div className="px-6 mt-4">
                    <div className="flex items-center gap-4">
                      <div className="signature-strip">
                        {cardData.holder}
                        <div className="cvv-display">
                          {showCVV ? cardData.cvv : "***"}
                        </div>
                      </div>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-2">
                      Authorized Signature - Not Valid Unless Signed
                    </p>
                  </div>

                  <div className="px-6 pb-6 mt-auto flex justify-between items-center">
                    <div className="text-[10px] text-gray-500 max-w-[200px]">
                      This card is property of Central Bank. If found, please return to any branch or call support.
                    </div>
                    <div className="w-10 h-10 opacity-50 grayscale">
                      {/* Hologram Circle */}
                      <div className="w-full h-full rounded-full bg-gradient-to-tr from-gray-300 to-white border border-gray-400"></div>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <p className="mt-6 text-sm text-gray-400 flex items-center gap-2">
              <svg className="w-4 h-4 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
              Tap card to flip
            </p>
          </div>

          {/* RIGHT: CONTROLS PANEL */}
          <div className="space-y-6">
            
            {/* Control Group 1: Security */}
            <div className="welcome-card">
              <h3 className="text-lg font-bold text-white mb-4 border-b border-[#233554] pb-2">Card Security</h3>
              
              {/* Toggle 1: Freeze */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isFrozen ? 'bg-red-500/10 text-red-400' : 'bg-[#233554] text-gray-300'}`}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  </div>
                  <div>
                    <p className="text-white font-medium">Freeze Card</p>
                    <p className="text-xs text-gray-400">Temporarily disable all transactions</p>
                  </div>
                </div>
                <div 
                  className={`toggle-switch ${isFrozen ? 'active' : ''}`} 
                  onClick={() => setIsFrozen(!isFrozen)}
                >
                  <div className="toggle-knob"></div>
                </div>
              </div>

              {/* Toggle 2: Show CVV */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-[#233554] text-gray-300">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  </div>
                  <div>
                    <p className="text-white font-medium">Reveal CVV</p>
                    <p className="text-xs text-gray-400">Show 3-digit security code on back</p>
                  </div>
                </div>
                <div 
                  className={`toggle-switch ${showCVV ? 'active' : ''}`} 
                  onClick={() => {
                    setShowCVV(!showCVV);
                    if (!showCVV && !isFlipped) setIsFlipped(true); // Auto flip to show
                  }}
                >
                  <div className="toggle-knob"></div>
                </div>
              </div>
            </div>

            {/* Control Group 2: Actions */}
            <div className="action-grid">
              
              {/* Report Lost Button */}
              <button className="action-card-btn danger">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <h4>Report Lost</h4>
                <p>Block card immediately</p>
              </button>

              {/* Replace Card Button */}
              <button className="action-card-btn primary">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <h4>Replace Card</h4>
                <p>Request a new card</p>
              </button>

            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
}