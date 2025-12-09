// src/pages/adminDashboard.jsx
import React, { useState, useEffect } from 'react';
import AdminLayout from '../components/AdminLayout';
import { getAllUsers, deleteUser, getAllTransactions, deleteTransaction, getAllComplaints, updateComplaintStatus, deleteComplaint } from '../api/api';
import '../styles/main.css';

const formatAmount = (value) => 
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('users'); // 'users', 'transactions', or 'complaints'
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersData, transactionsData, complaintsData] = await Promise.all([
        getAllUsers(),
        getAllTransactions(),
        getAllComplaints()
      ]);
      setUsers(usersData || []);
      setTransactions(transactionsData || []);
      setComplaints(complaintsData || []);
    } catch (error) {
      console.error('Error loading data:', error);
      setErrorMsg('Failed to load data');
      setTimeout(() => setErrorMsg(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete user "${userName}"? This will also delete all their transactions and beneficiaries.`)) {
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const response = await deleteUser(userId);
      if (response.success) {
        setUsers(users.filter(u => u.id !== userId));
        setSuccessMsg(`User "${userName}" deleted successfully.`);
        setTimeout(() => setSuccessMsg(''), 3000);
        // Reload transactions to reflect changes
        const transactionsData = await getAllTransactions();
        setTransactions(transactionsData || []);
      } else {
        setErrorMsg(response.message || 'Failed to delete user');
      }
    } catch (error) {
      setErrorMsg(error.message || 'Failed to delete user');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTransaction = async (transactionId) => {
    if (!window.confirm('Are you sure you want to delete this transaction? This action will adjust the user\'s balance accordingly.')) {
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const response = await deleteTransaction(transactionId);
      if (response.success) {
        setTransactions(transactions.filter(t => t.id !== transactionId));
        setSuccessMsg('Transaction deleted successfully.');
        setTimeout(() => setSuccessMsg(''), 3000);
        // Reload users to reflect balance changes
        const usersData = await getAllUsers();
        setUsers(usersData || []);
      } else {
        setErrorMsg(response.message || 'Failed to delete transaction');
      }
    } catch (error) {
      setErrorMsg(error.message || 'Failed to delete transaction');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => 
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.account_number?.includes(searchTerm)
  );

  const filteredTransactions = transactions.filter(transaction =>
    transaction.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    transaction.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    transaction.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    transaction.fromBank?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    transaction.toBank?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredComplaints = complaints.filter(complaint =>
    complaint.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    complaint.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    complaint.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    complaint.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    complaint.status?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUpdateComplaintStatus = async (complaintId, newStatus) => {
    setLoading(true);
    setErrorMsg('');

    try {
      const response = await updateComplaintStatus(complaintId, newStatus);
      if (response.success) {
        setComplaints(complaints.map(c => c.id === complaintId ? response.complaint : c));
        setSuccessMsg('Complaint status updated successfully.');
        setTimeout(() => setSuccessMsg(''), 3000);
      } else {
        setErrorMsg(response.message || 'Failed to update complaint status');
      }
    } catch (error) {
      setErrorMsg(error.message || 'Failed to update complaint status');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComplaint = async (complaintId) => {
    if (!window.confirm('Are you sure you want to delete this complaint?')) {
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const response = await deleteComplaint(complaintId);
      if (response.success) {
        setComplaints(complaints.filter(c => c.id !== complaintId));
        setSuccessMsg('Complaint deleted successfully.');
        setTimeout(() => setSuccessMsg(''), 3000);
      } else {
        setErrorMsg(response.message || 'Failed to delete complaint');
      }
    } catch (error) {
      setErrorMsg(error.message || 'Failed to delete complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Stats Cards */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '1.5rem',
          marginBottom: '2rem'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #112240 0%, #0a192f 100%)',
            border: '1px solid rgba(100, 255, 218, 0.2)',
            borderRadius: '12px',
            padding: '1.5rem',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '14px', color: '#8892b0', fontWeight: '500' }}>Total Users</span>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                background: 'rgba(100, 255, 218, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <svg className="w-5 h-5 text-[#64ffda]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
            </div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#64ffda' }}>{users.length}</div>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #112240 0%, #0a192f 100%)',
            border: '1px solid rgba(100, 255, 218, 0.2)',
            borderRadius: '12px',
            padding: '1.5rem',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '14px', color: '#8892b0', fontWeight: '500' }}>Total Transactions</span>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                background: 'rgba(100, 255, 218, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <svg className="w-5 h-5 text-[#64ffda]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
            </div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#64ffda' }}>{transactions.length}</div>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #112240 0%, #0a192f 100%)',
            border: '1px solid rgba(100, 255, 218, 0.2)',
            borderRadius: '12px',
            padding: '1.5rem',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '14px', color: '#8892b0', fontWeight: '500' }}>Total Balance</span>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                background: 'rgba(100, 255, 218, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <svg className="w-5 h-5 text-[#64ffda]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#64ffda' }}>
              {formatAmount(users.reduce((sum, u) => sum + (parseFloat(u.balance) || 0), 0))}
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #112240 0%, #0a192f 100%)',
            border: '1px solid rgba(100, 255, 218, 0.2)',
            borderRadius: '12px',
            padding: '1.5rem',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '14px', color: '#8892b0', fontWeight: '500' }}>Total Complaints</span>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                background: 'rgba(100, 255, 218, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <svg className="w-5 h-5 text-[#64ffda]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
            </div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#64ffda' }}>{complaints.length}</div>
            <div style={{ fontSize: '12px', color: '#8892b0', marginTop: '0.25rem' }}>
              {complaints.filter(c => c.status === 'pending').length} pending
            </div>
          </div>
        </div>

        {/* Success/Error Alerts */}
        {successMsg && (
          <div style={{
            marginBottom: '1.5rem',
            padding: '1rem 1.5rem',
            background: 'rgba(34, 197, 94, 0.1)',
            border: '1px solid rgba(34, 197, 94, 0.3)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            color: '#4ade80'
          }}>
            <svg style={{ width: '20px', height: '20px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/>
            </svg>
            <span style={{ fontWeight: '500', fontSize: '14px' }}>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div style={{
            marginBottom: '1.5rem',
            padding: '1rem 1.5rem',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '8px',
            color: '#f87171',
            fontSize: '14px'
          }}>
            {errorMsg}
          </div>
        )}

        {/* Main Content Card */}
        <div style={{
          background: 'linear-gradient(135deg, #112240 0%, #0a192f 100%)',
          border: '1px solid rgba(100, 255, 218, 0.2)',
          borderRadius: '16px',
          padding: '2rem',
          boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)'
        }}>
          {/* Tabs */}
          <div style={{ 
            display: 'flex', 
            gap: '1rem', 
            borderBottom: '2px solid rgba(35, 53, 84, 0.5)',
            marginBottom: '1.5rem'
          }}>
            <button
              onClick={() => {
                setActiveTab('users');
                setSearchTerm('');
              }}
              style={{
                padding: '0.75rem 1.5rem',
                fontWeight: '600',
                fontSize: '14px',
                transition: 'all 0.3s ease',
                borderBottom: activeTab === 'users' ? '2px solid #64ffda' : '2px solid transparent',
                color: activeTab === 'users' ? '#64ffda' : '#8892b0',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                marginBottom: '-2px'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== 'users') {
                  e.target.style.color = '#e6f1ff';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'users') {
                  e.target.style.color = '#8892b0';
                }
              }}
            >
              Registered Accounts ({users.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('transactions');
                setSearchTerm('');
              }}
              style={{
                padding: '0.75rem 1.5rem',
                fontWeight: '600',
                fontSize: '14px',
                transition: 'all 0.3s ease',
                borderBottom: activeTab === 'transactions' ? '2px solid #64ffda' : '2px solid transparent',
                color: activeTab === 'transactions' ? '#64ffda' : '#8892b0',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                marginBottom: '-2px'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== 'transactions') {
                  e.target.style.color = '#e6f1ff';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'transactions') {
                  e.target.style.color = '#8892b0';
                }
              }}
            >
              All Transactions ({transactions.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('complaints');
                setSearchTerm('');
              }}
              style={{
                padding: '0.75rem 1.5rem',
                fontWeight: '600',
                fontSize: '14px',
                transition: 'all 0.3s ease',
                borderBottom: activeTab === 'complaints' ? '2px solid #64ffda' : '2px solid transparent',
                color: activeTab === 'complaints' ? '#64ffda' : '#8892b0',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                marginBottom: '-2px'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== 'complaints') {
                  e.target.style.color = '#e6f1ff';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'complaints') {
                  e.target.style.color = '#8892b0';
                }
              }}
            >
              Complaints ({complaints.length})
            </button>
          </div>

          {/* Search Bar */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ position: 'relative' }}>
              <input 
                type="text" 
                placeholder={`Search ${activeTab === 'users' ? 'accounts' : activeTab === 'transactions' ? 'transactions' : 'complaints'}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem 0.75rem 2.5rem',
                  background: 'rgba(10, 25, 47, 0.5)',
                  border: '1px solid rgba(100, 255, 218, 0.2)',
                  borderRadius: '8px',
                  color: '#e6f1ff',
                  fontSize: '14px',
                  outline: 'none',
                  transition: 'all 0.3s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'rgba(100, 255, 218, 0.5)';
                  e.target.style.boxShadow = '0 0 0 3px rgba(100, 255, 218, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(100, 255, 218, 0.2)';
                  e.target.style.boxShadow = 'none';
                }}
              />
              <svg 
                style={{
                  position: 'absolute',
                  left: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '18px',
                  height: '18px',
                  color: '#8892b0',
                  pointerEvents: 'none'
                }}
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
            </div>
          </div>

          {/* Content */}
          {loading && users.length === 0 && transactions.length === 0 && complaints.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4rem 0' }}>
              <div style={{ textAlign: 'center' }}>
                <div className="animate-spin" style={{
                  width: '48px',
                  height: '48px',
                  border: '3px solid rgba(100, 255, 218, 0.3)',
                  borderTopColor: '#64ffda',
                  borderRadius: '50%',
                  margin: '0 auto 1rem'
                }}></div>
                <p style={{ color: '#8892b0' }}>Loading data...</p>
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'users' ? (
            /* Users Table */
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(35, 53, 84, 0.5)' }}>
                    {['Name', 'Email', 'Username', 'Account Number', 'Balance', 'Status', 'Created', 'Actions'].map((header) => (
                      <th key={header} style={{
                        textAlign: 'left',
                        padding: '1rem',
                        fontSize: '12px',
                        fontWeight: '600',
                        color: '#8892b0',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{ padding: '3rem', textAlign: 'center', color: '#8892b0' }}>
                        {searchTerm ? 'No users found matching your search.' : 'No users registered yet.'}
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => (
                      <tr 
                        key={user.id} 
                        style={{ 
                          borderBottom: '1px solid rgba(35, 53, 84, 0.3)',
                          transition: 'background 0.2s ease'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(17, 34, 64, 0.3)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        <td style={{ padding: '1rem', color: '#e6f1ff', fontWeight: '500' }}>{user.name}</td>
                        <td style={{ padding: '1rem', color: '#8892b0' }}>{user.email}</td>
                        <td style={{ padding: '1rem', color: '#8892b0' }}>{user.username}</td>
                        <td style={{ padding: '1rem', color: '#8892b0', fontFamily: 'monospace', fontSize: '13px' }}>{user.account_number || 'N/A'}</td>
                        <td style={{ padding: '1rem', color: '#64ffda', fontWeight: '600' }}>{formatAmount(user.balance || 0)}</td>
                        <td style={{ padding: '1rem' }}>
                          <span style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: '9999px',
                            fontSize: '11px',
                            fontWeight: '600',
                            background: user.status === 'Active' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                            color: user.status === 'Active' ? '#4ade80' : '#f87171'
                          }}>
                            {user.status || 'Active'}
                          </span>
                        </td>
                        <td style={{ padding: '1rem', color: '#8892b0', fontSize: '13px' }}>{formatDate(user.created_at)}</td>
                        <td style={{ padding: '1rem' }}>
                          <button
                            onClick={() => handleDeleteUser(user.id, user.name)}
                            disabled={loading}
                            style={{
                              padding: '0.375rem 0.75rem',
                              fontSize: '12px',
                              fontWeight: '600',
                              borderRadius: '6px',
                              background: 'rgba(239, 68, 68, 0.2)',
                              color: '#f87171',
                              border: '1px solid rgba(239, 68, 68, 0.4)',
                              cursor: loading ? 'not-allowed' : 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              transition: 'all 0.2s ease',
                              opacity: loading ? 0.5 : 1
                            }}
                            onMouseEnter={(e) => {
                              if (!loading) {
                                e.target.style.background = 'rgba(239, 68, 68, 0.3)';
                                e.target.style.borderColor = 'rgba(239, 68, 68, 0.6)';
                              }
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.background = 'rgba(239, 68, 68, 0.2)';
                              e.target.style.borderColor = 'rgba(239, 68, 68, 0.4)';
                            }}
                          >
                            <svg style={{ width: '14px', height: '14px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
              ) : activeTab === 'transactions' ? (
            /* Transactions Table */
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(35, 53, 84, 0.5)' }}>
                    {['Transaction ID', 'User', 'From Bank', 'To Bank', 'Amount', 'Type', 'Status', 'Date', 'Actions'].map((header) => (
                      <th key={header} style={{
                        textAlign: 'left',
                        padding: '1rem',
                        fontSize: '12px',
                        fontWeight: '600',
                        color: '#8892b0',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan="9" style={{ padding: '3rem', textAlign: 'center', color: '#8892b0' }}>
                        {searchTerm ? 'No transactions found matching your search.' : 'No transactions found.'}
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((transaction) => (
                      <tr 
                        key={transaction.id} 
                        style={{ 
                          borderBottom: '1px solid rgba(35, 53, 84, 0.3)',
                          transition: 'background 0.2s ease'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(17, 34, 64, 0.3)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        <td style={{ padding: '1rem', color: '#8892b0', fontFamily: 'monospace', fontSize: '13px' }}>{transaction.id}</td>
                        <td style={{ padding: '1rem' }}>
                          <div>
                            <div style={{ color: '#e6f1ff', fontWeight: '500' }}>{transaction.userName || 'N/A'}</div>
                            <div style={{ color: '#8892b0', fontSize: '12px' }}>{transaction.userEmail || ''}</div>
                          </div>
                        </td>
                        <td style={{ padding: '1rem', color: '#8892b0' }}>{transaction.fromBank}</td>
                        <td style={{ padding: '1rem', color: '#8892b0' }}>{transaction.toBank}</td>
                        <td style={{ padding: '1rem', color: '#64ffda', fontWeight: '600' }}>{formatAmount(transaction.amount || 0)}</td>
                        <td style={{ padding: '1rem' }}>
                          <span style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: '9999px',
                            fontSize: '11px',
                            fontWeight: '600',
                            background: transaction.type === 'Transfer' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(34, 197, 94, 0.2)',
                            color: transaction.type === 'Transfer' ? '#60a5fa' : '#4ade80'
                          }}>
                            {transaction.type}
                          </span>
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <span style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: '9999px',
                            fontSize: '11px',
                            fontWeight: '600',
                            background: transaction.status === 'completed' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(234, 179, 8, 0.2)',
                            color: transaction.status === 'completed' ? '#4ade80' : '#fbbf24'
                          }}>
                            {transaction.status}
                          </span>
                        </td>
                        <td style={{ padding: '1rem', color: '#8892b0', fontSize: '13px' }}>{formatDate(transaction.date)}</td>
                        <td style={{ padding: '1rem' }}>
                          <button
                            onClick={() => handleDeleteTransaction(transaction.id)}
                            disabled={loading}
                            style={{
                              padding: '0.375rem 0.75rem',
                              fontSize: '12px',
                              fontWeight: '600',
                              borderRadius: '6px',
                              background: 'rgba(239, 68, 68, 0.2)',
                              color: '#f87171',
                              border: '1px solid rgba(239, 68, 68, 0.4)',
                              cursor: loading ? 'not-allowed' : 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              transition: 'all 0.2s ease',
                              opacity: loading ? 0.5 : 1
                            }}
                            onMouseEnter={(e) => {
                              if (!loading) {
                                e.target.style.background = 'rgba(239, 68, 68, 0.3)';
                                e.target.style.borderColor = 'rgba(239, 68, 68, 0.6)';
                              }
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.background = 'rgba(239, 68, 68, 0.2)';
                              e.target.style.borderColor = 'rgba(239, 68, 68, 0.4)';
                            }}
                          >
                            <svg style={{ width: '14px', height: '14px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            /* Complaints Table */
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(35, 53, 84, 0.5)' }}>
                    {['ID', 'User', 'Subject', 'Message', 'Status', 'Date', 'Actions'].map((header) => (
                      <th key={header} style={{
                        textAlign: 'left',
                        padding: '1rem',
                        fontSize: '12px',
                        fontWeight: '600',
                        color: '#8892b0',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredComplaints.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ padding: '3rem', textAlign: 'center', color: '#8892b0' }}>
                        {searchTerm ? 'No complaints found matching your search.' : 'No complaints submitted yet.'}
                      </td>
                    </tr>
                  ) : (
                    filteredComplaints.map((complaint) => (
                      <tr 
                        key={complaint.id} 
                        style={{ 
                          borderBottom: '1px solid rgba(35, 53, 84, 0.3)',
                          transition: 'background 0.2s ease'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(17, 34, 64, 0.3)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        <td style={{ padding: '1rem', color: '#8892b0', fontFamily: 'monospace', fontSize: '13px' }}>#{complaint.id}</td>
                        <td style={{ padding: '1rem' }}>
                          <div>
                            <div style={{ color: '#e6f1ff', fontWeight: '500' }}>{complaint.user_name || 'N/A'}</div>
                            <div style={{ color: '#8892b0', fontSize: '12px' }}>{complaint.user_email || ''}</div>
                          </div>
                        </td>
                        <td style={{ padding: '1rem', color: '#e6f1ff', fontWeight: '500', maxWidth: '200px' }}>
                          <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {complaint.subject}
                          </div>
                        </td>
                        <td style={{ padding: '1rem', color: '#8892b0', fontSize: '13px', maxWidth: '300px' }}>
                          <div style={{ 
                            overflow: 'hidden', 
                            textOverflow: 'ellipsis', 
                            whiteSpace: 'nowrap',
                            maxWidth: '300px'
                          }}>
                            {complaint.message}
                          </div>
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <select
                            value={complaint.status}
                            onChange={(e) => handleUpdateComplaintStatus(complaint.id, e.target.value)}
                            disabled={loading}
                            style={{
                              padding: '0.25rem 0.75rem',
                              borderRadius: '6px',
                              fontSize: '11px',
                              fontWeight: '600',
                              background: complaint.status === 'pending' 
                                ? 'rgba(234, 179, 8, 0.2)' 
                                : complaint.status === 'in_progress'
                                ? 'rgba(59, 130, 246, 0.2)'
                                : 'rgba(34, 197, 94, 0.2)',
                              color: complaint.status === 'pending' 
                                ? '#fbbf24' 
                                : complaint.status === 'in_progress'
                                ? '#60a5fa'
                                : '#4ade80',
                              border: '1px solid transparent',
                              cursor: loading ? 'not-allowed' : 'pointer',
                              outline: 'none'
                            }}
                          >
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                          </select>
                        </td>
                        <td style={{ padding: '1rem', color: '#8892b0', fontSize: '13px' }}>{formatDate(complaint.created_at)}</td>
                        <td style={{ padding: '1rem' }}>
                          <button
                            onClick={() => handleDeleteComplaint(complaint.id)}
                            disabled={loading}
                            style={{
                              padding: '0.375rem 0.75rem',
                              fontSize: '12px',
                              fontWeight: '600',
                              borderRadius: '6px',
                              background: 'rgba(239, 68, 68, 0.2)',
                              color: '#f87171',
                              border: '1px solid rgba(239, 68, 68, 0.4)',
                              cursor: loading ? 'not-allowed' : 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              transition: 'all 0.2s ease',
                              opacity: loading ? 0.5 : 1
                            }}
                            onMouseEnter={(e) => {
                              if (!loading) {
                                e.target.style.background = 'rgba(239, 68, 68, 0.3)';
                                e.target.style.borderColor = 'rgba(239, 68, 68, 0.6)';
                              }
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.background = 'rgba(239, 68, 68, 0.2)';
                              e.target.style.borderColor = 'rgba(239, 68, 68, 0.4)';
                            }}
                          >
                            <svg style={{ width: '14px', height: '14px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
              )}
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}