// src/api/api.js
// Real API service to connect frontend to backend

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Helper function to get auth token
const getToken = () => {
  return localStorage.getItem('token');
};

// Helper function to make API requests
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  const url = `${API_BASE_URL}${endpoint}`;

  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      // Create error with the message from the API response
      const error = new Error(data.message || 'API request failed');
      error.response = { data, status: response.status };
      throw error;
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    // Re-throw the error so it can be caught by the calling function
    throw error;
  }
};

// Authentication APIs
export const loginUser = async (email, password) => {
  const response = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  
  if (response.success && response.token) {
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
  }
  
  return response;
};

export const signupUser = async (formData) => {
  const response = await apiRequest('/auth/signup', {
    method: 'POST',
    body: formData,
  });
  
  if (response.success && response.token) {
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
  }
  
  return response;
};

export const adminLogin = async (email, password) => {
  const response = await apiRequest('/auth/admin/login', {
    method: 'POST',
    body: { email, password },
  });
  
  if (response.success && response.token) {
    localStorage.setItem('token', response.token);
    localStorage.setItem('admin', JSON.stringify(response.admin));
  }
  
  return response;
};

export const adminSignup = async (name, email, password) => {
  const response = await apiRequest('/auth/admin/signup', {
    method: 'POST',
    body: { name, email, password },
  });
  
  return response;
};

// Account APIs
export const getAccount = async () => {
  return apiRequest('/account');
};

export const updateAccount = async (data) => {
  return apiRequest('/account', {
    method: 'PUT',
    body: data,
  });
};

// Transaction APIs
export const getTransactions = async () => {
  const response = await apiRequest('/transactions');
  return response.transactions || [];
};

export const createTransaction = async (transactionData) => {
  return apiRequest('/transactions', {
    method: 'POST',
    body: transactionData,
  });
};

export const receiveFunds = async (payload) => {
  return apiRequest('/transactions/receive', {
    method: 'POST',
    body: payload,
  });
};

export const getBeneficiaries = async () => {
  const response = await apiRequest('/transactions/beneficiaries');
  return response.beneficiaries || [];
};

export const addBeneficiary = async (beneficiaryData) => {
  return apiRequest('/transactions/beneficiaries', {
    method: 'POST',
    body: beneficiaryData,
  });
};

export const deleteBeneficiary = async (beneficiaryId) => {
  return apiRequest(`/transactions/beneficiaries/${beneficiaryId}`, {
    method: 'DELETE',
  });
};

// Banks APIs
export const getBanks = async () => {
  const response = await apiRequest('/banks');
  return response.banks || [];
};

export const addBank = async (bankData) => {
  return apiRequest('/banks', {
    method: 'POST',
    body: bankData,
  });
};

// Stats APIs
// Profile APIs
export const getProfile = async () => {
  const response = await apiRequest('/profile');
  return response.profile;
};

export const updateProfile = async (data) => {
  return apiRequest('/profile', {
    method: 'PUT',
    body: data,
  });
};

export const changePassword = async (currentPassword, newPassword) => {
  return apiRequest('/profile/password', {
    method: 'PUT',
    body: { currentPassword, newPassword },
  });
};

// Admin APIs
export const getAllUsers = async () => {
  const response = await apiRequest('/admin/users');
  return response.users || [];
};

export const deleteUser = async (userId) => {
  return apiRequest(`/admin/users/${userId}`, {
    method: 'DELETE',
  });
};

export const getAllTransactions = async () => {
  const response = await apiRequest('/admin/transactions');
  return response.transactions || [];
};

export const deleteTransaction = async (transactionId) => {
  return apiRequest(`/admin/transactions/${transactionId}`, {
    method: 'DELETE',
  });
};

// Complaints APIs
export const submitComplaint = async (subject, message) => {
  return apiRequest('/complaints', {
    method: 'POST',
    body: { subject, message },
  });
};

export const getAllComplaints = async () => {
  const response = await apiRequest('/admin/complaints');
  return response.complaints || [];
};

export const updateComplaintStatus = async (complaintId, status) => {
  return apiRequest(`/admin/complaints/${complaintId}/status`, {
    method: 'PUT',
    body: { status },
  });
};

export const deleteComplaint = async (complaintId) => {
  return apiRequest(`/admin/complaints/${complaintId}`, {
    method: 'DELETE',
  });
};

