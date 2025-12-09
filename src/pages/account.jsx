import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout';
import { useAuth } from '../context/AuthContext';
import { getAccount } from '../api/api';
import '../styles/main.css';

export default function Accounts() {
  const { user } = useAuth();
  const [showBalance, setShowBalance] = useState(false);
  const [accountData, setAccountData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAccountData = async () => {
      try {
        const response = await getAccount();
        if (response.success) {
          const account = response.account;
          setAccountData({
            accountNumber: account.account_number || 'N/A',
            iban: account.iban || 'N/A',
            currency: "USD",
            balance: parseFloat(account.balance || 0),
            status: account.status || 'Active',
            type: account.account_type ? account.account_type.charAt(0).toUpperCase() + account.account_type.slice(1) + ' Account' : 'Savings Account'
          });
        }
      } catch (error) {
        console.error('Error fetching account data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchAccountData();
    }
  }, [user]);

  // Helper to mask/format balance
  const displayedBalance = accountData 
    ? (showBalance 
        ? new Intl.NumberFormat('en-US', { style: 'currency', currency: accountData.currency }).format(accountData.balance)
        : "•••••••••••")
    : "Loading...";

  if (loading) {
    return (
      <Layout title="Account Overview">
        <div className="dashboard-container" style={{ padding: 0, background: 'transparent' }}>
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#64ffda] mx-auto"></div>
              <p className="mt-4 text-gray-400">Loading account information...</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!accountData) {
    return (
      <Layout title="Account Overview">
        <div className="dashboard-container" style={{ padding: 0, background: 'transparent' }}>
          <div className="text-center text-red-400">Failed to load account information</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Account Overview">
      <div className="dashboard-container" style={{ padding: 0, background: 'transparent' }}>
        
        {/* Header */}
        <div className="mb-8">
          <h2 className="dashboard-title">My Account</h2>
          <p className="dashboard-subtitle">Manage your personal banking details and preferences.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* LEFT: Digital Wallet Card (Balance Display) */}
          <div className="account-master-card">
            
            {/* Card Top: Chip & Bank Brand */}
            <div className="flex justify-between items-start z-10">
              <div className="w-12 h-9 rounded-md bg-gradient-to-br from-yellow-200 to-yellow-500 border border-white/20 opacity-90"></div>
              <span className="text-white/80 font-bold uppercase tracking-widest text-sm">Central Bank</span>
            </div>

            {/* Card Middle: Balance */}
            <div className="z-10 mt-8 mb-8">
              <p className="text-gray-300 text-sm uppercase tracking-wide mb-2">Total Available Balance</p>
              <div className="flex items-center gap-4">
                <h1 className="text-4xl md:text-5xl font-mono text-white font-bold tracking-tight">
                  {displayedBalance}
                </h1>
                <button 
                  onClick={() => setShowBalance(!showBalance)}
                  className="balance-toggle-btn"
                  title={showBalance ? "Hide Balance" : "Show Balance"}
                >
                  {showBalance ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  )}
                </button>
              </div>
            </div>

            {/* Card Bottom: Account Number & Name */}
            <div className="z-10">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-gray-400 text-xs uppercase mb-1">Account Holder</p>
                  <p className="text-white font-semibold text-lg tracking-wide">{user ? user.name : 'Guest User'}</p>
                </div>
                <div className="text-right">
                   <p className="text-gray-400 text-xs uppercase mb-1">Account Number</p>
                   <p className="text-white font-mono tracking-widest">
                     {accountData.accountNumber ? '**** ' + accountData.accountNumber.slice(-4) : 'N/A'}
                   </p>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT: Profile Details */}
          <div className="flex flex-col gap-6">
            
            {/* User Profile Box */}
            <div className="welcome-card flex items-center gap-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#64ffda] to-blue-600 flex items-center justify-center text-3xl font-bold text-[#0a192f] border-4 border-[#112240] shadow-xl">
                {user ? user.name.charAt(0) : 'G'}
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">{user ? user.name : 'Guest User'}</h3>
                <p className="text-[#64ffda] text-sm font-semibold uppercase tracking-wider mb-1">
                  {user ? user.organization : 'Central Bank Member'}
                </p>
                <div className="flex items-center gap-2 text-gray-400 text-sm">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  <span>{user ? user.email : 'user@example.com'}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="welcome-card p-6">
              <h4 className="text-white font-bold mb-4">Account Settings</h4>
              
              <div className="settings-grid">
                
                {/* View Statements Button - NOW FUNCTIONAL */}
                <button 
                  onClick={() => navigate('/statement')} 
                  className="settings-tile group"
                >
                  <div className="settings-icon-box">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h5>Statements</h5>
                  <span>View transaction history</span>
                </button>

                {/* Change Password Button */}
                <button className="settings-tile group">
                  <div className="settings-icon-box">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <h5>Security</h5>
                  <span>Change Password</span>
                </button>

              </div>
            </div>

          </div>

        </div>

        {/* Bottom: Detailed Info Grid */}
        <div className="info-grid-row">
          
          <div className="info-detail-box">
            <p className="premium-label">Account Type</p>
            <p className="text-xl font-bold text-white">{accountData.type}</p>
          </div>

          <div className="info-detail-box">
            <p className="premium-label">Account Status</p>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <p className="text-xl font-bold text-green-400">{accountData.status}</p>
            </div>
          </div>

          <div className="info-detail-box">
             <p className="premium-label">Full IBAN</p>
             <p className="text-lg font-mono text-gray-300 break-all">{accountData.iban}</p>
          </div>

        </div>

      </div>
    </Layout>
  );
}