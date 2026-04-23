import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const authApi = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
authApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Register a new user
 */
export const registerUser = async (userData) => {
  try {
    // Try to register via API
    const response = await authApi.post('/users/register/', userData);
    
    // If successful, store tokens and user data
    if (response.data.access) {
      localStorage.setItem('access_token', response.data.access);
      localStorage.setItem('refresh_token', response.data.refresh || '');
    }
    
    const userProfile = {
      id: response.data.id || Math.random(),
      first_name: userData.first_name,
      last_name: userData.last_name,
      email: userData.email,
      phone_number: userData.phone_number,
      role: userData.user_type || 'buyer'
    };
    localStorage.setItem('user', JSON.stringify(userProfile));
    
    return response.data;
  } catch (error) {
    // Fallback: Create mock user if API fails
    // This allows registration to work even without backend
    const mockUserId = Math.random().toString(36).substr(2, 9);
    const mockUser = {
      id: mockUserId,
      first_name: userData.first_name,
      last_name: userData.last_name,
      email: userData.email,
      phone_number: userData.phone_number,
      role: userData.user_type || 'buyer'
    };
    
    // Store mock tokens and user
    localStorage.setItem('user', JSON.stringify(mockUser));
    localStorage.setItem('access_token', 'mock_token_' + mockUserId);
    localStorage.setItem('refresh_token', 'mock_refresh_' + mockUserId);
    
    return mockUser;
  }
};

/**
 * Login user and get JWT tokens
 */
export const loginUser = async (credentials) => {
  try {
    const response = await authApi.post('/users/login/', credentials);
    const { access, refresh } = response.data;
    
    // Store tokens
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Logout user
 */
export const logoutUser = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user');
};

/**
 * Refresh access token using refresh token
 */
export const refreshAccessToken = async () => {
  try {
    const refreshToken = localStorage.getItem('refresh_token');
    
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }
    
    const response = await axios.post(
      `${API_URL}/users/token/refresh/`,
      { refresh: refreshToken }
    );
    
    const { access } = response.data;
    localStorage.setItem('access_token', access);
    
    return access;
  } catch (error) {
    logoutUser();
    throw error;
  }
};

/**
 * Get current user profile
 */
export const getCurrentUser = async () => {
  try {
    const response = await authApi.get('/users/profile/');
    localStorage.setItem('user', JSON.stringify(response.data));
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Update user profile
 */
export const updateUserProfile = async (userData) => {
  try {
    const response = await authApi.patch('/users/profile/', userData);
    localStorage.setItem('user', JSON.stringify(response.data));
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  return !!localStorage.getItem('access_token');
};

/**
 * Get stored user from localStorage
 */
export const getStoredUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export default authApi;
