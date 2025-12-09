// src/pages/Support.jsx
import React, { useState } from 'react';
import Layout from '../components/layout';
import { submitComplaint } from '../api/api';
import '../styles/main.css';

export default function Support() {
  const [formData, setFormData] = useState({ subject: '', message: '' });
  const [isSent, setIsSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const response = await submitComplaint(formData.subject, formData.message);
      if (response.success) {
        setIsSent(true);
        setFormData({ subject: '', message: '' });
        setTimeout(() => setIsSent(false), 4000);
      } else {
        setErrorMsg(response.message || 'Failed to submit complaint');
      }
    } catch (error) {
      setErrorMsg(error.message || 'Failed to submit complaint. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Help & Support">
      <div className="dashboard-container" style={{ padding: 0, background: 'transparent' }}>
        
        {/* Header */}
        <div className="mb-8">
          <h2 className="dashboard-title">Customer Care</h2>
          <p className="dashboard-subtitle">
            We are here to help. Reach out to us for inquiries, disputes, or technical support.
          </p>
        </div>

        {/* Quick Contact Grid */}
        <div className="support-grid mb-8">
          
          {/* Card 1: Phone */}
          <div className="support-card">
            <div className="support-icon-box">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
            </div>
            <h3 className="text-white font-bold text-lg">24/7 Helpline</h3>
            <p className="text-gray-400 text-sm mt-1 mb-4">Immediate assistance for urgent matters.</p>
            <a href="tel:+18001234567" className="text-[#64ffda] font-semibold text-sm hover:underline">
              +9242 7663222
            </a>
          </div>

          {/* Card 2: Email */}
          <div className="support-card">
            <div className="support-icon-box">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
            </div>
            <h3 className="text-white font-bold text-lg">Email Support</h3>
            <p className="text-gray-400 text-sm mt-1 mb-4">For detailed inquiries and document submission.</p>
            <a href="mailto:support@centralbank.com" className="text-[#64ffda] font-semibold text-sm hover:underline">
              support@centralbank.com
            </a>
          </div>

          {/* Card 3: Live Chat */}
          <div className="support-card">
            <div className="support-icon-box">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
            </div>
            <h3 className="text-white font-bold text-lg">Live Chat</h3>
            <p className="text-gray-400 text-sm mt-1 mb-4">Chat with our virtual assistant instantly.</p>
            <button className="text-[#64ffda] font-semibold text-sm hover:underline">
              Start Conversation &rarr;
            </button>
          </div>
        </div>

{/* Right: Premium Feedback Form */}
          <div className="welcome-card h-full flex flex-col justify-between relative overflow-hidden">
            
            {/* Decorative background blur element */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#64ffda] opacity-5 rounded-full blur-3xl pointer-events-none"></div>

            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-[rgba(100,255,218,0.1)] flex items-center justify-center text-[#64ffda]">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                </div>
                <h3 className="text-xl font-bold text-white">Contact Us</h3>
              </div>
              <p className="text-sm text-gray-400 mb-6 pl-11">
                Found a bug or have a feature request? Let us know.
              </p>
              
              {isSent ? (
                // Success State View
                <div className="h-64 flex flex-col items-center justify-center text-center space-y-4 animate-fadeIn">
                  <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mb-2">
                    <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
                  </div>
                  <h4 className="text-xl font-bold text-white">Message Received</h4>
                  <p className="text-gray-400 text-sm max-w-xs">
                    Your complaint has been submitted successfully. Our team will review your feedback shortly.
                  </p>
                  <button 
                    onClick={() => setIsSent(false)}
                    className="mt-4 text-[#64ffda] text-sm font-semibold hover:underline"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                // Form View
                <form onSubmit={handleSubmit} className="space-y-5">
                  {errorMsg && (
                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                      {errorMsg}
                    </div>
                  )}
                  
                  <div className="input-group">
                    <label className="premium-label">Topic Selection</label>
                    <div className="relative">
                      <select 
                        className="premium-input appearance-none cursor-pointer"
                        value={formData.subject}
                        onChange={(e) => setFormData({...formData, subject: e.target.value})}
                        required
                        disabled={loading}
                      >
                        <option value="" disabled>Choose a subject...</option>
                        <option value="Report a Technical Bug">Report a Technical Bug</option>
                        <option value="Account & Security">Account & Security</option>
                        <option value="Transaction Dispute">Transaction Dispute</option>
                        <option value="General Feedback">General Feedback</option>
                      </select>
                      {/* Custom Arrow for Select */}
                      <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-gray-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                      </div>
                    </div>
                  </div>

                  <div className="input-group">
                    <label className="premium-label">Detailed Description</label>
                    <textarea 
                      rows="5"
                      className="premium-input resize-none"
                      placeholder="Please provide specific details regarding your inquiry..."
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      required
                      disabled={loading}
                    ></textarea>
                  </div>

                  <div className="pt-2">
                    <button type="submit" className="btn-glow w-full justify-center group" disabled={loading}>
                      {loading ? (
                        <span>Submitting...</span>
                      ) : (
                        <>
                          <span>Submit Ticket</span>
                          <svg className="w-1 h-1 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

        {/* Security Note */}
        <div className="mt-8 p-4 rounded-lg bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.2)] flex items-start gap-3">
          <div>
            <h4 className="text-red-400 font-bold text-sm">Security Notice</h4>
            <p className="text-red-300/80 text-sm mt-1">
              Central Bank staff will <strong>never</strong> ask for your password, PIN, or OTP. Do not share your login credentials with anyone.
            </p>
          </div>
        </div>

      </div>
    </Layout>
  );
}