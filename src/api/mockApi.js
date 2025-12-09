// src/api/mockApi.js

// Mock data for the central banking system
const mockData = {
  stats: {
    totalReserves: 15.2 * 10**12, // $15.2 Trillion
    moneySupplyM2: 21.7 * 10**12, // $21.7 Trillion
    memberBanksCount: 4800,
    policyRate: 5.25, // in percent
  },
  banks: [
    { id: 'B001', name: 'Global Trust Bank', assets: 3.1 * 10**12, country: 'USA', joinedDate: '2005-03-15' },
    { id: 'B002', name: 'National Commerce Bank', assets: 2.5 * 10**12, country: 'USA', joinedDate: '2002-08-20' },
    { id: 'B003', name: 'Pioneer Financial', assets: 1.8 * 10**12, country: 'USA', joinedDate: '2010-11-01' },
    { id: 'B004', name: 'Unity Savings & Loan', assets: 950 * 10**9, country: 'USA', joinedDate: '2015-06-10' },
    { id: 'B005', name: 'Keystone Industrial Bank', assets: 1.2 * 10**12, country: 'USA', joinedDate: '2008-09-22' },
  ],
  transactions: [
    { id: 'T1001', fromBank: 'Global Trust Bank', toBank: 'National Commerce Bank', amount: 50 * 10**9, date: '2023-10-26T10:00:00Z', type: 'Inter-bank Transfer' },
    { id: 'T1002', fromBank: 'US Treasury', toBank: 'Pioneer Financial', amount: 120 * 10**9, date: '2023-10-26T09:30:00Z', type: 'Govt. Securities Purchase' },
    { id: 'T1003', fromBank: 'Keystone Industrial Bank', toBank: 'Central Bank', amount: 15 * 10**9, date: '2023-10-25T15:00:00Z', type: 'Discount Window Loan' },
    { id: 'T1004', fromBank: 'National Commerce Bank', toBank: 'Unity Savings & Loan', amount: 25 * 10**9, date: '2023-10-25T11:45:00Z', type: 'Inter-bank Transfer' },
    { id: 'T1005', fromBank: 'Central Bank', toBank: 'Global Trust Bank', amount: 200 * 10**9, date: '2023-10-24T14:00:00Z', type: 'Open Market Operation' },
  ]
};

// Simulate API calls
const simulateApiCall = (data) => new Promise(resolve => {
  setTimeout(() => {
    resolve(data);
  }, 500); // 500ms delay to simulate network latency
});

export const getStats = () => simulateApiCall(mockData.stats);
export const getBanks = () => simulateApiCall(mockData.banks);
export const getTransactions = () => simulateApiCall(mockData.transactions);

// Simulate updating the policy rate
export const updatePolicyRate = (newRate) => {
  mockData.stats.policyRate = newRate;
  return simulateApiCall({ success: true, newRate: mockData.stats.policyRate });
};

// Mock users for authentication
const mockUsers = [
  { id: '1', email: 'admin@centralbank.com', password: 'admin123', name: 'Admin User', organization: 'Central Bank' },
  { id: '2', email: 'user@bank.com', password: 'user123', name: 'Bank User', organization: 'Member Bank' },
];

// Simulate login
export const loginUser = (email, password) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const user = mockUsers.find(u => u.email === email && u.password === password);
      if (user) {
        const { password: _, ...userWithoutPassword } = user;
        resolve({ success: true, user: userWithoutPassword });
      } else {
        resolve({ success: false, message: 'Invalid email or password' });
      }
    }, 500);
  });
};

// Simulate signup
export const signupUser = (formData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Check if user already exists
      const existingUser = mockUsers.find(u => u.email === formData.email);
      if (existingUser) {
        resolve({ success: false, message: 'User with this email already exists' });
        return;
      }

      // Create new user
      const newUser = {
        id: String(mockUsers.length + 1),
        email: formData.email,
        name: formData.name,
        organization: formData.organization,
      };
      
      // Add to mock users (in real app, this would be saved to database)
      mockUsers.push({
        ...newUser,
        password: formData.password,
      });

      resolve({ success: true, user: newUser });
    }, 500);
  });
};
