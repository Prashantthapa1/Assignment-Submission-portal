'use client';

/**
 * Authentication Context
 * Manages global authentication state and provides auth methods
 */

import { createContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import authAPI from '../lib/api/auth';
import { 
  ROUTES, 
  SUCCESS_MESSAGES, 
  USER_KEY 
} from '../lib/utils/constants';
import { 
  setLocalStorage, 
  getLocalStorage, 
  removeLocalStorage,
  clearLocalStorage 
} from '../lib/utils/helpers';

// Create the context
export const AuthContext = createContext(null);

/**
 * AuthProvider Component
 * Wraps the app and provides authentication state and methods
 */
export const AuthProvider = ({ children }) => {
  const router = useRouter();
  
  // State
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  /**
   * Initialize authentication state
   * Check if user is logged in on mount
   */
  const initializeAuth = useCallback(async () => {
    try {
      setLoading(true);
      
      // Try to get user from localStorage first (for faster UI)
      const storedUser = getLocalStorage(USER_KEY);
      if (storedUser) {
        setUser(storedUser);
        setIsAuthenticated(true);
      }

      // Verify with backend only if we have stored user data
      if (storedUser) {
        try {
          const response = await authAPI.getProfile();
          
          // Backend returns: { success: true, data: { user: {...} } }
          if (response.success && response.data && response.data.user) {
            setUser(response.data.user);
            setIsAuthenticated(true);
            setLocalStorage(USER_KEY, response.data.user);
          } else {
            // Invalid session, clear everything
            setUser(null);
            setIsAuthenticated(false);
            removeLocalStorage(USER_KEY);
          }
        } catch (error) {
          // If backend verification fails, clear local data
          // console.error('[Auth] Backend verification failed:', error);
          setUser(null);
          setIsAuthenticated(false);
          removeLocalStorage(USER_KEY);
        }
      }
    } catch (error) {
      // console.error('[Auth] Initialization failed:', error);
      setUser(null);
      setIsAuthenticated(false);
      removeLocalStorage(USER_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Login user
   * @param {object} credentials - Email and password
   * @returns {Promise<object>} - Response with user data
   */
  const login = async (credentials) => {
    try {
      // Don't set global loading here to prevent unmounting of login form
      // setLoading(true);
      const response = await authAPI.login(credentials);

      // Backend returns: { success: true, data: { user: {...}, tokens: {...} } }
      if (response.success && response.data && response.data.user) {
        const userData = response.data.user;
        
        // Update state
        setUser(userData);
        setIsAuthenticated(true);
        
        // Store in localStorage
        setLocalStorage(USER_KEY, userData);
        
        // Redirect to dashboard
        router.push(ROUTES.DASHBOARD);
        
        return {
          success: true,
          message: SUCCESS_MESSAGES.LOGIN,
          data: userData,
        };
      }

      throw new Error('Login failed');
    } catch (error) {
      // console.error('[Auth] Login failed:', error);
      throw error;
    } 
    // finally {
    //   setLoading(false);
    // }
  };

  /**
   * Register new user
   * @param {object} userData - Registration data
   * @returns {Promise<object>} - Response with success message
   */
  const register = async (userData) => {
    try {
      // Don't set global loading here to prevent unmounting of register form
      // setLoading(true);
      const response = await authAPI.register(userData);

      if (response.success && response.data && response.data.user) {
        // Auto Login on Registration (tokens are set in cookies by backend)
        const user = response.data.user;
        setUser(user);
        setIsAuthenticated(true);
        setLocalStorage(USER_KEY, user);
        
        return {
          success: true,
          message: "Registration successful! Loading dashboard...",
          data: user,
        };
      }

      throw new Error('Registration failed');
    } catch (error) {
      // console.error('[Auth] Registration failed:', error);
      throw error;
    } 
    // finally {
    //   setLoading(false);
    // }
  };

  /**
   * Logout user
   */
  const logout = async () => {
    try {
      setLoading(true);
      
      // Call backend logout (to clear cookies)
      await authAPI.logout();
      
      // Clear state
      setUser(null);
      setIsAuthenticated(false);
      
      // Clear localStorage
      clearLocalStorage();
      
      // Redirect to login
      router.push(ROUTES.LOGIN);
      
      return {
        success: true,
        message: SUCCESS_MESSAGES.LOGOUT,
      };
    } catch (error) {
      // console.error('[Auth] Logout error:', error);
      
      // Even if backend fails, clear local state
      setUser(null);
      setIsAuthenticated(false);
      clearLocalStorage();
      router.push(ROUTES.LOGIN);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Update user profile in state
   * @param {object} updatedUser - Updated user data
   */
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    setLocalStorage(USER_KEY, updatedUser);
  };

  /**
   * Refresh user profile from backend
   */
  const refreshUser = async () => {
    try {
      const response = await authAPI.getProfile();
      
      // Backend returns: { success: true, data: { user: {...} } }
      if (response.success && response.data && response.data.user) {
        setUser(response.data.user);
        setLocalStorage(USER_KEY, response.data.user);
        return response.data.user;
      }
    } catch (error) {
      // console.error('[Auth] Failed to refresh user:', error);
      throw error;
    }
  };

  /**
   * Check if user has specific role
   * @param {string} role - Role to check
   * @returns {boolean}
   */
  const hasRole = (role) => {
    return user?.role === role;
  };

  /**
   * Check if user can access resource
   * @param {string[]} allowedRoles - Array of allowed roles
   * @returns {boolean}
   */
  const canAccess = (allowedRoles) => {
    if (!user || !allowedRoles) return false;
    return allowedRoles.includes(user.role);
  };

  const forgotPassword = async (email) => {
    return await authAPI.forgotPassword(email);
  };

  const resetPassword = async (token, newPassword, confirmPassword) => {
    return await authAPI.resetPassword(token, newPassword, confirmPassword);
  };

  // Initialize auth on mount
  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  // Context value
  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    updateUser,
    refreshUser,
    hasRole,
    canAccess,
    forgotPassword,
    resetPassword
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
