import { createContext, useContext, useEffect, useState } from 'react';
import * as authService from '../services/authService';

/**
 * Auth Context for global authentication state
 */
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [justLoggedIn, setJustLoggedIn] = useState(false);

  // Initialize auth state on mount
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      const storedUser = authService.getStoredUser();
      if (storedUser && authService.isAuthenticated()) {
        setUser(storedUser);
      }
    } catch (err) {
      console.error('Auth initialization error:', err);
      authService.logoutUser();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);
      setIsLoading(true);
      const response = await authService.loginUser({ email, password });
      
      // Fetch user profile
      const userProfile = await authService.getCurrentUser();
      setUser(userProfile);
      setJustLoggedIn(true);
      
      return response;
    } catch (err) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setError(null);
      setIsLoading(true);
      const response = await authService.registerUser(userData);
      
      // Get the stored user from localStorage (which was set by registerUser)
      const storedUser = authService.getStoredUser();
      if (storedUser) {
        setUser(storedUser);
      } else {
        // Fallback: create user profile if not in storage
        const userProfile = {
          id: response.id || Math.random(),
          first_name: userData.first_name,
          last_name: userData.last_name,
          email: userData.email,
          phone_number: userData.phone_number,
          role: userData.user_type || 'buyer'
        };
        setUser(userProfile);
        localStorage.setItem('user', JSON.stringify(userProfile));
      }
      
      setJustLoggedIn(true);
      
      return response;
    } catch (err) {
      setError(err.message || 'Registration failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authService.logoutUser();
    setUser(null);
    setJustLoggedIn(false);
  };

  const clearLoginFlag = () => {
    setJustLoggedIn(false);
  };

  const updateProfile = async (userData) => {
    try {
      setError(null);
      setIsLoading(true);
      const updated = await authService.updateUserProfile(userData);
      setUser(updated);
      return updated;
    } catch (err) {
      setError(err.message || 'Profile update failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const value = {
    user,
    isLoading,
    error,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: !!user,
    justLoggedIn,
    clearLoginFlag,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Hook to use auth context
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
