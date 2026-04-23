/**
 * API Services for Properties
 * Contains all API calls for property-related operations
 */

import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Fetch all properties with optional filters
 */
export const getProperties = async (filters = {}) => {
  try {
    const response = await api.get('/properties/', { params: filters });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Fetch single property by slug
 */
export const getPropertyBySlug = async (slug) => {
  try {
    const response = await api.get(`/properties/${slug}/`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Fetch featured properties
 */
export const getFeaturedProperties = async (limit = 6) => {
  try {
    const response = await api.get('/properties/', {
      params: { is_featured: true, limit }
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Search properties by county
 */
export const getPropertiesByCounty = async (countyId, filters = {}) => {
  try {
    const response = await api.get('/properties/', {
      params: { county: countyId, ...filters }
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Fetch locations (counties, sub-counties, areas)
 */
export const getLocations = async (locationType = '') => {
  try {
    const response = await api.get('/locations/', {
      params: locationType ? { location_type: locationType } : {}
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Fetch sub-counties for a county
 */
export const getSubCounties = async (countyId) => {
  try {
    const response = await api.get('/locations/sub-counties/', {
      params: { county_id: countyId }
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Fetch areas for a sub-county
 */
export const getAreas = async (subCountyId) => {
  try {
    const response = await api.get('/locations/areas/', {
      params: { sub_county_id: subCountyId }
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Save property to favorites/wishlist
 */
export const savePropertyToFavorites = async (propertyId) => {
  try {
    const response = await api.post(`/properties/${propertyId}/favorite/`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Remove property from favorites
 */
export const removePropertyFromFavorites = async (propertyId) => {
  try {
    const response = await api.delete(`/properties/${propertyId}/favorite/`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get user's favorite properties
 */
export const getFavoriteProperties = async () => {
  try {
    const response = await api.get('/properties/favorites/');
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Submit property inquiry
 */
export const submitPropertyInquiry = async (propertyId, inquiryData) => {
  try {
    const response = await api.post(
      `/properties/${propertyId}/inquiries/`,
      inquiryData
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Schedule property viewing
 */
export const schedulePropertyViewing = async (propertyId, viewingData) => {
  try {
    const response = await api.post(
      `/properties/${propertyId}/viewings/`,
      viewingData
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get property categories
 */
export const getPropertyCategories = async () => {
  try {
    const response = await api.get('/property-categories/');
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Increment property view count
 */
export const incrementPropertyViews = async (propertyId) => {
  try {
    const response = await api.post(`/properties/${propertyId}/increment-views/`);
    return response.data;
  } catch (error) {
    console.error('Error incrementing views:', error);
    // Don't throw - this is a non-critical operation
  }
};

export default api;
