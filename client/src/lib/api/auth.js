/**
 * Authentication API Services
 * All authentication-related API calls
 */

import { get, post, patch } from './client';
import { API_ENDPOINTS } from '../utils/constants';

/**
 * Register a new user
 * @param {object} userData - User registration data
 * @param {string} userData.name - User's full name
 * @param {string} userData.email - User's email
 * @param {string} userData.password - User's password
 * @param {string} userData.role - User's role (student/teacher/admin)
 * @returns {Promise<object>} - Response with user data
 */
export const register = (userData) => {
  return post(API_ENDPOINTS.AUTH.REGISTER, userData);
};

/**
 * Login user
 * @param {object} credentials - User credentials
 * @param {string} credentials.email - User's email
 * @param {string} credentials.password - User's password
 * @returns {Promise<object>} - Response with user data and token
 */
export const login = (credentials) => {
  return post(API_ENDPOINTS.AUTH.LOGIN, credentials);
};

/**
 * Logout user
 * @returns {Promise<object>} - Response confirming logout
 */
export const logout = () => {
  return post(API_ENDPOINTS.AUTH.LOGOUT);
};

/**
 * Get current user profile
 * @returns {Promise<object>} - User profile data
 */
export const getProfile = () => {
  return get(API_ENDPOINTS.AUTH.PROFILE);
};

/**
 * Change user password
 * @param {string} userId - User ID
 * @param {object} passwordData - Password change data
 * @param {string} passwordData.currentPassword - Current password
 * @param {string} passwordData.newPassword - New password
 * @returns {Promise<object>} - Response confirming password change
 */
export const changePassword = (userId, passwordData) => {
  return patch(API_ENDPOINTS.AUTH.CHANGE_PASSWORD(userId), passwordData);
};

/**
 * Refresh authentication token
 * @returns {Promise<object>} - Response with new token
 */
export const refreshToken = () => {
  return post(API_ENDPOINTS.AUTH.REFRESH_TOKEN);
};

export const forgotPassword = (email) => {
    return post('/auth/forgot-password', { email });
};

export const resetPassword = (token, newPassword, confirmPassword) => {
    return post('/auth/reset-password', { token, newPassword, confirmPassword });
};

/**
 * Verify if user is authenticated
 * Checks by fetching profile
 * @returns {Promise<boolean>} - True if authenticated
 */
export const verifyAuth = async () => {
  try {
    await getProfile();
    return true;
  } catch (error) {
    return false;
  }
};

const authAPI = {
  register,
  login,
  logout,
  getProfile,
  changePassword,
  refreshToken,
  verifyAuth,
  // forgotPassword,
  // resetPassword
};

export default authAPI;
