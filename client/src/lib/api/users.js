/**
 * User API Services
 * All user management related API calls
 */

import { get, put, patch, del } from './client';
import { API_ENDPOINTS } from '../utils/constants';

/**
 * Get all users (paginated)
 * Admin: Gets all users
 * Teacher: Gets only students
 * @param {object} params - Query parameters
 * @param {number} params.page - Page number
 * @param {number} params.limit - Items per page
 * @param {string} params.search - Search query
 * @param {string} params.role - Filter by role (admin only)
 * @returns {Promise<object>} - Paginated users with headers
 */
export const getUsers = (params = {}) => {
  // Convert numbers to strings for backend validation
  const queryParams = {
    ...params,
    page: params.page ? String(params.page) : '1',
    limit: params.limit ? String(params.limit) : '10',
  };
  
  // Remove undefined, null, or empty string values
  Object.keys(queryParams).forEach(key => {
    if (queryParams[key] === undefined || queryParams[key] === '' || queryParams[key] === null) {
      delete queryParams[key];
    }
  });
  
  return get(API_ENDPOINTS.USERS.BASE, { params: queryParams });
};

/**
 * Get user by ID
 * @param {string} userId - User ID
 * @returns {Promise<object>} - User data
 */
export const getUserById = (userId) => {
  return get(API_ENDPOINTS.USERS.BY_ID(userId));
};

/**
 * Update user
 * @param {string} userId - User ID
 * @param {object} userData - Updated user data
 * @returns {Promise<object>} - Updated user data
 */
export const updateUser = (userId, userData) => {
  return patch(API_ENDPOINTS.USERS.BY_ID(userId), userData);
};

/**
 * Delete user
 * @param {string} userId - User ID
 * @returns {Promise<object>} - Delete confirmation
 */
export const deleteUser = (userId) => {
  return del(API_ENDPOINTS.USERS.BY_ID(userId));
};

const userAPI = {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
};

export default userAPI;