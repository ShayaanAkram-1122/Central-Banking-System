// src/pages/Banks.jsx
import React, { useEffect, useState } from 'react';
import Layout from '../components/layout';
import { getBanks } from '../api/api'; 
import '../styles/main.css';

// Extended List of 30 Banks for Search Simulation
const ALL_AVAILABLE_BANKS = [
  // USA
  { id: 'b1', name: 'Chase Bank', country: 'USA' },
  { id: 'b2', name: 'Bank of America', country: 'USA' },
  { id: 'b3', name: 'Wells Fargo', country: 'USA' },
  { id: 'b4', name: 'Citibank', country: 'Global' },
  { id: 'b11', name: 'JPMorgan Chase', country: 'USA' },
  { id: 'b12', name: 'Goldman Sachs', country: 'USA' },
  { id: 'b13', name: 'Morgan Stanley', country: 'USA' },
  // UK
  { id: 'b5', name: 'HSBC Holdings', country: 'UK' },
  { id: 'b6', name: 'Barclays', country: 'UK' },
  { id: 'b7', name: 'Standard Chartered', country: 'UK' },
  { id: 'b31', name: 'Lloyds Banking Group', country: 'UK' },
  { id: 'b32', name: 'NatWest Group', country: 'UK' },
  // Europe
  { id: 'b8', name: 'Deutsche Bank', country: 'Germany' },
  { id: 'b14', name: 'UBS Group', country: 'Switzerland' },
  { id: 'b15', name: 'Credit Suisse', country: 'Switzerland' },
  { id: 'b16', name: 'BNP Paribas', country: 'France' },
  { id: 'b17', name: 'Societe Generale', country: 'France' },
  { id: 'b18', name: 'Banco Santander', country: 'Spain' },
  { id: 'b19', name: 'BBVA', country: 'Spain' },
  { id: 'b20', name: 'ING Group', country: 'Netherlands' },
  // Pakistan
  { id: 'b9', name: 'HBL (Habib Bank)', country: 'Pakistan' },
  { id: 'b10', name: 'Meezan Bank', country: 'Pakistan' },
  { id: 'b29', name: 'UBL (United Bank Ltd)', country: 'Pakistan' },
  { id: 'b30', name: 'MCB Bank', country: 'Pakistan' },
  // Canada
  { id: 'b21', name: 'Royal Bank of Canada', country: 'Canada' },
  { id: 'b22', name: 'TD Bank', country: 'Canada' },
  // Asia / Pacific
  { id: 'b23', name: 'Bank of China', country: 'China' },
  { id: 'b24', name: 'ICBC', country: 'China' },
  { id: 'b25', name: 'Mitsubishi UFJ', country: 'Japan' },
  { id: 'b27', name: 'Commonwealth Bank', country: 'Australia' },
];

export default function Banks() {
  const [linkedBanks, setLinkedBanks] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  // Load initial linked banks from API
  useEffect(() => {
    const loadBanks = async () => {
      try {
        const data = await getBanks();
        setLinkedBanks(data || []);
      } catch (error) {
        console.error('Error loading banks:', error);
      }
    };
    loadBanks();
  }, []);

  // Search Logic (Filters the banks from API)
  useEffect(() => {
    if (searchQuery.length > 0) {
      const results = linkedBanks.filter(bank => 
        bank.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, linkedBanks]);

  const handleLinkBank = (bank) => {
    // Logic to "Link" the bank would go here
    alert(`Secure connection initiated with ${bank.name} (${bank.country})`);
    setIsModalOpen(false);
    setSearchQuery('');
  };

  return (
    <Layout title="Registered Banks">
      <div className="dashboard-container" style={{ padding: 0, background: 'transparent' }}>
        
        {/* --- Header Section --- */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-4 border-b border-[#233554]">
          <div>
            <h2 className="dashboard-title" style={{ fontSize: '2rem' }}>Financial Connections</h2>
            <p className="dashboard-subtitle" style={{ textAlign: 'left', margin: '0.5rem 0' }}>
              Manage your linked banking institutions and payment gateways.
            </p>
          </div>
        </div>

        {/* --- Linked Banks Grid --- */}
        <div className="banks-grid">
          {linkedBanks.map((bank) => (
            <div key={bank.id} className="bank-card-premium">
              <div className="bank-card-header">
                <div className="bank-icon-large">
                  {bank.name.charAt(0)}
                </div>
                <div className="bank-status-pill status-active">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                  Verified
                </div>
              </div>
              <div className="bank-details">
                <h3>{bank.name}</h3>
                <div className="bank-meta">
                  <span>ID: {bank.id}</span>
                  <span>Since: {bank.joinedDate || '2023-01-01'}</span>
                  <span className="text-[#64ffda] text-xs mt-1">Authorized for Transfers</span>
                </div>
              </div>
              <div className="bank-actions">
                <button className="action-btn-outline">View History</button>
                <button className="action-btn-outline" style={{borderColor: '#ef4444', color: '#ef4444'}}>Unlink</button>
              </div>
            </div>
          ))}
        </div>

        {/* --- IMPROVED Link Bank Modal --- */}
        {isModalOpen && (
          <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              
              {/* Close Button */}
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="modal-close-btn"
              >
                &times;
              </button>

              {/* Modal Text Header */}
              <div className="mt-1">
                <h3 className="text-xl font-bold text-white">Link Bank Account</h3>
                <p className="text-sm text-gray-400 mt-1">Select your institution to securely connect.</p>
              </div>

              {/* Search Bar */}
              <div className="search-input-container">
                <input 
                  type="text" 
                  className="search-input"
                  placeholder="Search (e.g. Chase, Wells Fargo)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
                {/* Icon */}
                <svg className="search-icon-absolute" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              {/* Dynamic Content */}
              <div className="flex-1">
                
                {!searchQuery && (
                    <div>
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Popular Institutions</h4>
                      <div className="popular-banks-grid">
                        {/* Show first 3 banks from the list */}
                        {linkedBanks.slice(0, 3).map((bank) => (
                          <div key={bank.id} className="popular-bank-item" onClick={() => handleLinkBank(bank)}>
                            <div className="popular-bank-icon">
                              {bank.name.charAt(0)}
                            </div>
                            <span className="text-xs font-medium text-center text-gray-300">{bank.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                )}

                {searchQuery && (
                  <div className="search-results-list mt-2">
                    {searchResults.length > 0 ? (
                      searchResults.map(bank => (
                        <div key={bank.id} className="search-result-item" onClick={() => handleLinkBank(bank)}>
                          {/* Avatar */}
                          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#0a192f] font-bold text-sm">
                            {bank.name.charAt(0)}
                          </div>
                          
                          {/* Bank Info */}
                          <div className="flex-1">
                            <div className="text-white font-medium text-sm">{bank.name}</div>
                            <div className="text-xs text-gray-400">{bank.country}</div>
                          </div>
                          
                          {/* --- UPDATED ARROW ICON --- */}
                          <svg className="search-result-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-6 text-gray-500 text-sm">
                        No banks found matching "{searchQuery}"
                      </div>
                    )}
                  </div>
                )}

              </div>
            </div>
          </div>
        )}

      </div>
    </Layout>
  );
}