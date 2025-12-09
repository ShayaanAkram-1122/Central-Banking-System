// src/pages/Statement.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout';
import { getTransactions, getAccount } from '../api/api';
import { useAuth } from '../context/AuthContext';
import '../styles/main.css';

const formatCurrency = (amount) => 
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

export default function Statement() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [accountData, setAccountData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentMonth] = useState(new Date().toLocaleString('default', { month: 'long', year: 'numeric' }));

  useEffect(() => {
    loadStatementData();
  }, []);

  const loadStatementData = async () => {
    try {
      const [txData, accountResponse] = await Promise.all([
        getTransactions(),
        getAccount()
      ]);

      setTransactions(txData || []);
      if (accountResponse.success) {
        setAccountData(accountResponse.account);
      }
    } catch (error) {
      console.error('Error loading statement data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Process transactions into statement format
  const processStatement = () => {
    if (!accountData || transactions.length === 0) {
      return [];
    }

    const openingBalance = parseFloat(accountData.balance || 0);
    let runningBalance = openingBalance;
    
    // Reverse transactions to show newest first, then reverse for statement (oldest first)
    const sortedTx = [...transactions].reverse();
    
    // Add opening balance entry
    const statementEntries = [{
      id: 'OPENING',
      date: new Date().toISOString().split('T')[0],
      desc: 'Opening Balance',
      ref: '-',
      debit: 0,
      credit: 0,
      balance: openingBalance
    }];

    // Process each transaction
    sortedTx.forEach((tx, index) => {
      const amount = parseFloat(tx.amount || 0);
      runningBalance += amount; // Add because transfers are negative in our system
      
      statementEntries.push({
        id: tx.id || `TXN-${index + 1}`,
        date: tx.date ? new Date(tx.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        desc: `Transfer to ${tx.toBank || 'Unknown'}`,
        ref: tx.id || '-',
        debit: amount,
        credit: 0,
        balance: runningBalance
      });
    });

    return statementEntries;
  };

  const statementData = processStatement();
  const totalDebits = statementData.reduce((acc, item) => acc + item.debit, 0);
  const totalCredits = statementData.reduce((acc, item) => acc + item.credit, 0);
  const closingBalance = statementData.length > 0 ? statementData[statementData.length - 1].balance : 0;
  const openingBalance = statementData.length > 0 ? statementData[0].balance : 0;

  if (loading) {
    return (
      <Layout title="E-Statement">
        <div className="dashboard-container" style={{ padding: 0, background: 'transparent' }}>
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#64ffda] mx-auto"></div>
              <p className="mt-4 text-gray-400">Loading statement...</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="E-Statement">
      <div className="dashboard-container" style={{ padding: 0, background: 'transparent' }}>
        
        {/* Navigation */}
        <div className="flex justify-between items-center mb-6">
          <button 
            onClick={() => navigate('/account')}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
            Back to Accounts
          </button>
        </div>

        {/* The Statement Document Container */}
        <div className="welcome-card p-0 overflow-hidden">
          
          {/* Header Section */}
          <div className="statement-header-box">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center text-[#0a192f] font-bold text-xl shadow-lg">
                  CB
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white leading-none">Central Bank</h2>
                  <p className="text-sm text-gray-400 mt-1">Official Account Statement</p>
                </div>
              </div>
              
              <div className="statement-meta">
                <div><span>Account Name:</span> <strong>{user?.name || 'N/A'}</strong></div>
                <div><span>Account Number:</span> <strong>{accountData?.account_number || 'N/A'}</strong></div>
                <div><span>Statement Period:</span> <strong>{currentMonth}</strong></div>
              </div>
            </div>
            
            <div className="text-right">
              <p className="text-gray-400 text-sm mb-1 uppercase tracking-wider">Closing Balance</p>
              <h1 className="text-4xl font-mono font-bold text-white">{formatCurrency(closingBalance)}</h1>
            </div>
          </div>

          {/* Summary Stats Row */}
          <div className="p-6 bg-[#0a192f]/50 border-b border-[#233554]">
            <div className="statement-summary-grid">
              <div className="stat-box">
                <h6>Opening Balance</h6>
                <p>{formatCurrency(openingBalance)}</p>
              </div>
              <div className="stat-box credit">
                <h6>Total Credits (+)</h6>
                <p>{formatCurrency(totalCredits)}</p>
              </div>
              <div className="stat-box debit">
                <h6>Total Debits (-)</h6>
                <p>{formatCurrency(totalDebits)}</p>
              </div>
            </div>
          </div>

          {/* Transaction Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[rgba(255,255,255,0.02)] border-b border-[#233554]">
                  <th className="py-4 pl-6 text-xs font-bold uppercase tracking-wider text-[#64ffda]">Date</th>
                  <th className="px-4 py-4 text-xs font-bold uppercase tracking-wider text-[#64ffda]">Description</th>
                  <th className="px-4 py-4 text-xs font-bold uppercase tracking-wider text-[#64ffda]">Reference</th>
                  <th className="px-4 py-4 text-xs font-bold uppercase tracking-wider text-red-400 text-right">Debit</th>
                  <th className="px-4 py-4 text-xs font-bold uppercase tracking-wider text-green-400 text-right">Credit</th>
                  <th className="px-4 py-4 text-xs font-bold uppercase tracking-wider text-white text-right pr-6">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#233554]">
                {statementData.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-gray-400">No transactions found</td>
                  </tr>
                ) : (
                  statementData.map((row) => (
                    <tr key={row.id} className="hover:bg-[#1d2d50] transition-colors">
                      <td className="py-4 pl-6 text-sm text-gray-300 font-mono whitespace-nowrap">{row.date}</td>
                      <td className="px-4 py-4 text-sm font-semibold text-white">{row.desc}</td>
                      <td className="px-4 py-4 text-sm text-gray-500 font-mono text-xs">{row.ref}</td>
                      <td className="px-4 py-4 text-sm text-right text-gray-400 font-mono">
                        {row.debit > 0 ? formatCurrency(row.debit) : '-'}
                      </td>
                      <td className="px-4 py-4 text-sm text-right text-gray-400 font-mono">
                        {row.credit > 0 ? formatCurrency(row.credit) : '-'}
                      </td>
                      <td className="px-4 py-4 text-sm font-bold text-white text-right pr-6 font-mono">
                        {formatCurrency(row.balance)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="p-8 text-center border-t border-[#233554] mt-4">
            <p className="text-xs text-gray-500 leading-relaxed">
              This is a computer-generated statement and does not require a signature. <br/>
              For any discrepancies, please contact Central Bank support at <strong>support@centralbank.com</strong> within 24 hours of generation.
              <br/> Generated on: {new Date().toLocaleDateString()}
            </p>
          </div>

        </div>
      </div>
    </Layout>
  );
}
