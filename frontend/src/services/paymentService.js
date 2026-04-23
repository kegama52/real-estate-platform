/**
 * API Services for Payments & M-Pesa
 */

import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Initiate M-Pesa STK Push payment
 * 
 * @param {Object} paymentData - Payment details
 * @param {string} paymentData.phone_number - Customer phone (254XXXXXXXXX)
 * @param {string} paymentData.amount - Amount in KES
 * @param {string} paymentData.transaction_type - Type of transaction
 * @param {string} paymentData.description - Transaction description
 * @returns {Promise<Object>} STK Push response with CheckoutRequestID
 * 
 * @example
 * const result = await initiateSTKPush({
 *   phone_number: '254712345678',
 *   amount: '1000',
 *   transaction_type: 'property_inquiry',
 *   description: 'Property inquiry fee'
 * });
 */
export const initiateSTKPush = async (paymentData) => {
  try {
    const response = await api.post('/payments/mpesa/initiate/', paymentData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Verify M-Pesa transaction status
 * 
 * @param {string} checkoutRequestId - CheckoutRequestID from STK Push response
 * @returns {Promise<Object>} Transaction status details
 */
export const verifyMpesaTransaction = async (checkoutRequestId) => {
  try {
    const response = await api.post('/payments/mpesa/verify/', {
      checkout_request_id: checkoutRequestId
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Get user's transaction history
 * 
 * @returns {Promise<Array>} List of user's M-Pesa transactions
 */
export const getTransactionHistory = async () => {
  try {
    const response = await api.get('/payments/mpesa/history/');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Get single transaction details
 * 
 * @param {string} transactionId - Transaction UUID
 * @returns {Promise<Object>} Transaction details
 */
export const getTransactionDetails = async (transactionId) => {
  try {
    const response = await api.get(`/payments/mpesa/${transactionId}/`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export default api;
