// src/pages/Transactions.jsx
import React, { useState, useEffect } from 'react';
import Layout from '../components/layout';
import { getBeneficiaries, addBeneficiary, createTransaction, getBanks, receiveFunds, deleteBeneficiary } from '../api/api';
import { getAccount } from '../api/api';
import '../styles/main.css';

const formatAmount = (value) => 
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

export default function Transactions() {
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [banks, setBanks] = useState([]);
  const [accountBalance, setAccountBalance] = useState(0);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isReceiveOpen, setIsReceiveOpen] = useState(false);
  const [selectedBeneficiary, setSelectedBeneficiary] = useState(null);
  const [selectedReceiveBeneficiary, setSelectedReceiveBeneficiary] = useState(null);
  const [formData, setFormData] = useState({ name: '', account: '', bank: '', email: '' });
  const [transferData, setTransferData] = useState({ amount: '', beneficiary: '', notes: '' });
  const [receiveData, setReceiveData] = useState({ amount: '', beneficiary: '', notes: '' });
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [benData, banksData, accountData] = await Promise.all([
        getBeneficiaries(),
        getBanks(),
        getAccount()
      ]);
      setBeneficiaries(benData || []);
      setBanks(banksData || []);
      if (accountData.success) {
        setAccountBalance(parseFloat(accountData.account.balance || 0));
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setErrorMsg('Failed to load data');
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleTransferChange = (e) => {
    setTransferData({ ...transferData, [e.target.name]: e.target.value });
  };

  const handleReceiveChange = (e) => {
    setReceiveData({ ...receiveData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const response = await addBeneficiary(formData);
      if (response.success) {
        setBeneficiaries([...beneficiaries, response.beneficiary]);
        setFormData({ name: '', account: '', bank: '', email: '' });
        setIsFormOpen(false);
        setSuccessMsg(`Successfully added ${formData.name} to accounts.`);
        setTimeout(() => setSuccessMsg(''), 3000);
      } else {
        setErrorMsg(response.message || 'Failed to add beneficiary');
      }
    } catch (error) {
      setErrorMsg(error.message || 'Failed to add beneficiary');
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    if (!selectedBeneficiary && !transferData.beneficiary) {
      setErrorMsg('Please select a beneficiary');
      setLoading(false);
      return;
    }

    const amount = parseFloat(transferData.amount);
    if (isNaN(amount) || amount <= 0) {
      setErrorMsg('Please enter a valid amount');
      setLoading(false);
      return;
    }

    if (amount > accountBalance) {
      setErrorMsg('Insufficient balance');
      setLoading(false);
      return;
    }

    try {
      const beneficiary = selectedBeneficiary || beneficiaries.find(b => b.id.toString() === transferData.beneficiary);
      const response = await createTransaction({
        toBank: beneficiary.bank,
        amount: amount,
        type: 'Transfer'
      });

      if (response.success) {
        setTransferData({ amount: '', beneficiary: '', notes: '' });
        setSelectedBeneficiary(null);
        setIsTransferOpen(false);
        setSuccessMsg(`Successfully transferred ${formatAmount(amount)} to ${beneficiary.name}`);
        setTimeout(() => setSuccessMsg(''), 3000);
        // Reload data
        loadData();
      } else {
        setErrorMsg(response.message || 'Transfer failed');
      }
    } catch (error) {
      setErrorMsg(error.message || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  const openTransferModal = (beneficiary) => {
    setSelectedBeneficiary(beneficiary);
    setTransferData({ amount: '', beneficiary: beneficiary.id.toString(), notes: '' });
    setIsTransferOpen(true);
  };

  const openReceiveModal = (beneficiary) => {
    setSelectedReceiveBeneficiary(beneficiary);
    setReceiveData({ amount: '', beneficiary: beneficiary.id.toString(), notes: '' });
    setIsReceiveOpen(true);
  };

  const handleReceive = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    if (!selectedReceiveBeneficiary && !receiveData.beneficiary) {
      setErrorMsg('Please select a beneficiary');
      setLoading(false);
      return;
    }

    const amount = parseFloat(receiveData.amount);
    if (isNaN(amount) || amount <= 0) {
      setErrorMsg('Please enter a valid amount');
      setLoading(false);
      return;
    }

    try {
      const beneficiary = selectedReceiveBeneficiary || beneficiaries.find(b => b.id.toString() === receiveData.beneficiary);
      const response = await receiveFunds({
        fromBank: beneficiary.bank,
        amount: amount,
        type: 'Incoming Transfer'
      });

      if (response.success) {
        setReceiveData({ amount: '', beneficiary: '', notes: '' });
        setSelectedReceiveBeneficiary(null);
        setIsReceiveOpen(false);
        setSuccessMsg(`Received ${formatAmount(amount)} from ${beneficiary.name}`);
        setTimeout(() => setSuccessMsg(''), 3000);
        loadData();
      } else {
        setErrorMsg(response.message || 'Receive failed');
      }
    } catch (error) {
      setErrorMsg(error.message || 'Receive failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBeneficiary = async (beneficiaryId, beneficiaryName) => {
    if (!window.confirm(`Are you sure you want to remove ${beneficiaryName} from your beneficiaries?`)) {
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const response = await deleteBeneficiary(beneficiaryId);
      if (response.success) {
        setBeneficiaries(beneficiaries.filter(b => b.id !== beneficiaryId));
        setSuccessMsg(`Successfully removed ${beneficiaryName} from beneficiaries.`);
        setTimeout(() => setSuccessMsg(''), 3000);
      } else {
        setErrorMsg(response.message || 'Failed to remove beneficiary');
      }
    } catch (error) {
      setErrorMsg(error.message || 'Failed to remove beneficiary');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Transactions & Payees">
      <div className="dashboard-container" style={{ padding: 0, background: 'transparent' }}>
        
        {/* --- Header & Actions --- */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h2 className="dashboard-title">Payments Center</h2>
            <p className="dashboard-subtitle">Manage payees and track your financial flow.</p>
          </div>
          {/* Outer button completely removed */}
        </div>

        {/* --- Success/Error Alerts --- */}
        {successMsg && (
          <div className="mb-6 animate-fadeIn success-message-box">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
            <span className="font-medium text-sm">{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mb-6 animate-fadeIn p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {errorMsg}
          </div>
        )}

        {/* =========================================================
            BENEFICIARIES
           ========================================================= */}
          <div className="animate-fadeIn">
            {/* Quick Transfer Card */}
            <div className="welcome-card mb-6 p-6 bg-gradient-to-r from-[#0a192f] to-[#112240] border border-[#64ffda]/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#64ffda]/10 flex items-center justify-center">
                    <svg className="w-6 h-6 text-[#64ffda]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1">Quick Transfer</h3>
                    <p className="text-sm text-gray-400">Send money instantly to your beneficiaries</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => {
                      setSelectedBeneficiary(null);
                      setTransferData({ amount: '', beneficiary: '', notes: '' });
                      setIsTransferOpen(true);
                    }}
                    className="btn-glow px-6 py-3 flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                    <span>Send Funds</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      setSelectedReceiveBeneficiary(null);
                      setReceiveData({ amount: '', beneficiary: '', notes: '' });
                      setIsReceiveOpen(true);
                    }}
                    className="btn-glow px-6 py-3 flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v14m7-7H5" />
                    </svg>
                    <span>Receive Funds</span>
                  </button>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-[#233554] flex items-center gap-6">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Available Balance</p>
                  <p className="text-xl font-bold text-[#64ffda]">{formatAmount(accountBalance)}</p>
                </div>
                {beneficiaries.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Saved Beneficiaries</p>
                    <p className="text-lg font-semibold text-white">{beneficiaries.length}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-2">
              <h3 className="text-xl font-bold text-white">Saved Accounts ({beneficiaries.length})</h3>
              <div className="page-search-container">
                <input 
                  type="text" 
                  placeholder="Search accounts..." 
                  className="page-search-input"
                />
                <svg className="page-search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              </div>
            </div>

            <div className="cards-grid-container">
              {beneficiaries.map((ben) => (
                <div key={ben.id} className="payee-card group">
                  <div className="flex justify-between items-start">
                    <div className="card-chip"></div>
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-400">{ben.bank}</span>
                  </div>

                  <div className="mt-2">
                    <p className="text-gray-400 text-xs uppercase mb-1">Account Number</p>
                    <p className="text-xl font-mono text-white tracking-widest">
                      {ben.account.length > 4 ? '**** ' + ben.account.slice(-4) : ben.account}
                    </p>
                  </div>

                  <div className="flex justify-between items-end mt-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase">Account Holder</p>
                      <p className="text-sm font-bold text-[#e6f1ff]">{ben.name}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openTransferModal(ben)}
                        className="px-3 py-1 text-xs font-semibold rounded-full bg-[#64ffda] text-[#0a192f] shadow-lg hover:bg-[#64ffda]/90 transition-colors"
                      >
                        Send
                      </button>
                      <button
                        onClick={() => openReceiveModal(ben)}
                        className="px-3 py-1 text-xs font-semibold rounded-full bg-[#0a192f] text-[#64ffda] border border-[#64ffda]/40 shadow-lg hover:border-[#64ffda] transition-colors"
                      >
                        Receive
                      </button>
                      <button
                        onClick={() => handleDeleteBeneficiary(ben.id, ben.name)}
                        className="px-3 py-1.5 text-xs font-semibold rounded-full bg-red-500/20 text-red-400 border border-red-500/40 shadow-lg hover:bg-red-500/30 hover:border-red-500/60 transition-colors flex items-center gap-1"
                        title="Remove beneficiary"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <button 
                onClick={() => setIsFormOpen(true)}
                className="add-card-ghost group"
              >
                <div className="add-card-icon-box">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
                </div>
                <span className="font-semibold text-sm tracking-wide">Add New Account</span>
              </button>
            </div>
          </div>
        {/* =========================================================
            ADD BENEFICIARY MODAL
           ========================================================= */}
        {isFormOpen && (
          <div className="modal-overlay" onClick={() => setIsFormOpen(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <button onClick={() => setIsFormOpen(false)} className="modal-close-btn">&times;</button>
              <div className="mb-6">
                <h3 className="text-xl font-bold text-white">Add New Account</h3>
                <p className="text-sm text-gray-400">Enter banking details to save a new beneficiary account.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="input-group">
                  <label className="premium-label">Full Name</label>
                  <input 
                    type="text" 
                    name="name" 
                    required
                    className="premium-input"
                    placeholder="e.g. John Doe"
                    value={formData.name}
                    onChange={handleInputChange}
                    autoFocus
                  />
                </div>

                <div className="input-group">
                  <label className="premium-label">Bank Name</label>
                  <div className="relative">
                    <select 
                      name="bank" 
                      required
                      className="premium-input appearance-none"
                      value={formData.bank}
                      onChange={handleInputChange}
                    >
                      <option value="">Select Bank...</option>
                      {banks.map(bank => (
                        <option key={bank.id} value={bank.name}>{bank.name}</option>
                      ))}
                    </select>
                    <svg className="absolute right-3 top-3.5 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>

                <div className="input-group">
                  <label className="premium-label">Account / IBAN</label>
                  <input 
                    type="text" 
                    name="account" 
                    required
                    className="premium-input font-mono"
                    placeholder="US88 0000 0000..."
                    value={formData.account}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="input-group">
                  <label className="premium-label">Email (Optional)</label>
                  <input 
                    type="email" 
                    name="email" 
                    className="premium-input"
                    placeholder="beneficiary@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="pt-4">
                  <button type="submit" className="btn-glow w-full justify-center" disabled={loading}>
                    {loading ? 'Saving...' : 'Save Account'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* =========================================================
            TRANSFER MONEY MODAL
           ========================================================= */}
        {isTransferOpen && (
          <div className="modal-overlay" onClick={() => setIsTransferOpen(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <button onClick={() => setIsTransferOpen(false)} className="modal-close-btn">&times;</button>
              <div className="mb-6">
                <h3 className="text-xl font-bold text-white">Transfer Funds</h3>
                <p className="text-sm text-gray-400">
                  Send money to a beneficiary account
                </p>
                <div className="mt-3 p-3 bg-[#0a192f] rounded-lg border border-[#233554]">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-400">Available Balance</span>
                    <span className="text-lg font-bold text-[#64ffda]">{formatAmount(accountBalance)}</span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleTransfer} className="space-y-4">
                <div className="input-group">
                  <label className="premium-label">Select Beneficiary</label>
                  
                  {/* LOGIC: If no beneficiaries, show EMPTY STATE BOX, otherwise show SELECT */}
                  {beneficiaries.length === 0 ? (
                    <div className="mt-2 p-6 rounded-xl border border-dashed border-[#64ffda]/50 bg-[#112240]/50 flex flex-col items-center justify-center text-center animate-fadeIn">
                      <div className="w-12 h-12 mb-3 rounded-full bg-[#64ffda]/10 flex items-center justify-center text-[#64ffda]">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>
                      </div>
                      <h4 className="text-white font-bold mb-1">No Payees Found</h4>
                      <p className="text-gray-400 text-sm mb-4">You must add a beneficiary before sending funds.</p>
                      <button 
                        type="button"
                        onClick={() => {
                          setIsTransferOpen(false);
                          setIsFormOpen(true);
                        }}
                        className="btn-glow py-2 px-6 text-sm flex items-center gap-2"
                      >
                        Add Beneficiary
                      </button>
                    </div>
                  ) : (
                    <div className="relative">
                      <select 
                        name="beneficiary" 
                        required
                        className="premium-input appearance-none"
                        value={selectedBeneficiary ? selectedBeneficiary.id.toString() : transferData.beneficiary}
                        onChange={(e) => {
                          const selectedId = e.target.value;
                          if (selectedId) {
                            const ben = beneficiaries.find(b => b.id.toString() === selectedId);
                            setSelectedBeneficiary(ben || null);
                            setTransferData({ ...transferData, beneficiary: selectedId });
                          } else {
                            setSelectedBeneficiary(null);
                            setTransferData({ ...transferData, beneficiary: '' });
                          }
                        }}
                      >
                        <option value="">Select Beneficiary...</option>
                        {beneficiaries.map(ben => (
                          <option key={ben.id} value={ben.id}>
                            {ben.name} - {ben.bank} ({ben.account.length > 4 ? '**** ' + ben.account.slice(-4) : ben.account})
                          </option>
                        ))}
                      </select>
                      <svg className="absolute right-3 top-3.5 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                    </div>
                  )}
                </div>

                <div className="input-group">
                  <label className="premium-label">Amount</label>
                  <input 
                    type="number" 
                    name="amount" 
                    required
                    min="0.01"
                    step="0.01"
                    max={accountBalance}
                    className="premium-input font-mono"
                    placeholder="0.00"
                    value={transferData.amount}
                    onChange={handleTransferChange}
                    // Disable input if no beneficiaries
                    disabled={beneficiaries.length === 0}
                  />
                </div>

                <div className="input-group">
                  <label className="premium-label">Notes (Optional)</label>
                  <textarea 
                    name="notes" 
                    className="premium-input"
                    rows="3"
                    placeholder="Add a note for this transaction..."
                    value={transferData.notes}
                    onChange={handleTransferChange}
                    disabled={beneficiaries.length === 0}
                  />
                </div>

                <div className="pt-4">
                  <button type="submit" className="btn-glow w-full justify-center" disabled={loading || beneficiaries.length === 0}>
                    {loading ? 'Processing...' : 'Transfer Money'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* =========================================================
            RECEIVE MONEY MODAL
           ========================================================= */}
        {isReceiveOpen && (
          <div className="modal-overlay" onClick={() => setIsReceiveOpen(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <button onClick={() => setIsReceiveOpen(false)} className="modal-close-btn">&times;</button>
              <div className="mb-6 space-y-3">
                <h3 className="text-xl font-bold text-white">Receive Funds</h3>
                <p className="text-sm text-gray-400">Log incoming amounts when a beneficiary sends you money.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-[#233554] bg-[#0a192f]/70">
                    <p className="text-xs text-gray-500 uppercase mb-2 tracking-wide">Selected Beneficiary</p>
                    {selectedReceiveBeneficiary ? (
                      <div>
                        <p className="text-white font-semibold">{selectedReceiveBeneficiary.name}</p>
                        <p className="text-xs text-gray-400">{selectedReceiveBeneficiary.bank}</p>
                        <p className="text-xs text-gray-500 font-mono mt-1">
                          {selectedReceiveBeneficiary.account}
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">Choose a beneficiary below to populate their details.</p>
                    )}
                  </div>
                  <div className="p-4 rounded-xl border border-[#233554] bg-[#0a192f]/70">
                    <p className="text-xs text-gray-500 uppercase mb-2 tracking-wide">Current Balance</p>
                    <p className="text-2xl font-bold text-[#64ffda]">{formatAmount(accountBalance)}</p>
                    <p className="text-xs text-gray-500 mt-1">Balance updates immediately after recording funds.</p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleReceive} className="space-y-4">
                <div className="input-group">
                  <label className="premium-label">Select Beneficiary</label>
                  
                  {/* LOGIC: If no beneficiaries, show EMPTY STATE BOX, otherwise show SELECT */}
                  {beneficiaries.length === 0 ? (
                    <div className="mt-2 p-6 rounded-xl border border-dashed border-[#64ffda]/50 bg-[#112240]/50 flex flex-col items-center justify-center text-center animate-fadeIn">
                      <div className="w-12 h-12 mb-3 rounded-full bg-[#64ffda]/10 flex items-center justify-center text-[#64ffda]">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>
                      </div>
                      <h4 className="text-white font-bold mb-1">No Payees Found</h4>
                      <p className="text-gray-400 text-sm mb-4">You must add a beneficiary before receiving funds.</p>
                      <button 
                        type="button"
                        onClick={() => {
                          setIsReceiveOpen(false);
                          setIsFormOpen(true);
                        }}
                        className="btn-glow py-2 px-6 text-sm flex items-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
                        </svg>
                        Add Beneficiary Now
                      </button>
                    </div>
                  ) : (
                    <div className="relative">
                      <select
                        name="beneficiary"
                        required
                        className="premium-input appearance-none"
                        value={selectedReceiveBeneficiary ? selectedReceiveBeneficiary.id.toString() : receiveData.beneficiary}
                        onChange={(e) => {
                          const selectedId = e.target.value;
                          if (selectedId) {
                            const ben = beneficiaries.find(b => b.id.toString() === selectedId);
                            setSelectedReceiveBeneficiary(ben || null);
                            setReceiveData({ ...receiveData, beneficiary: selectedId });
                          } else {
                            setSelectedReceiveBeneficiary(null);
                            setReceiveData({ ...receiveData, beneficiary: '' });
                          }
                        }}
                      >
                        <option value="">Select Beneficiary...</option>
                        {beneficiaries.map(ben => (
                          <option key={ben.id} value={ben.id}>
                            {ben.name} - {ben.bank} ({ben.account.length > 4 ? '**** ' + ben.account.slice(-4) : ben.account})
                          </option>
                        ))}
                      </select>
                      <svg className="absolute right-3 top-3.5 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                    </div>
                  )}
                </div>

                <div className="input-group">
                  <label className="premium-label">Amount Received</label>
                  <input
                    type="number"
                    name="amount"
                    required
                    min="0.01"
                    step="0.01"
                    className="premium-input font-mono text-lg"
                    placeholder="0.00"
                    value={receiveData.amount}
                    onChange={handleReceiveChange}
                    autoFocus
                    disabled={beneficiaries.length === 0}
                  />
                </div>

                <div className="pt-4">
                  <button type="submit" className="btn-glow w-full justify-center gap-2" disabled={loading || beneficiaries.length === 0}>
                    {loading ? (
                      'Processing...'
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v14m7-7H5" />
                        </svg>
                        Record Incoming Funds
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </Layout>
  );
}