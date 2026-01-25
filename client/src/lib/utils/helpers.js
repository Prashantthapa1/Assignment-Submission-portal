/**
 * Utility Helper Functions
 * Reusable helper functions for common operations
 */

import { VALIDATION, ERROR_MESSAGES, USER_ROLES } from './constants';

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} - True if valid
 */
export const isValidEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  return VALIDATION.EMAIL_REGEX.test(email.trim());
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {object} - { isValid: boolean, message: string }
 */
export const validatePassword = (password) => {
  if (!password) {
    return { isValid: false, message: 'Password is required' };
  }
  
  if (password.length < VALIDATION.PASSWORD_MIN_LENGTH) {
    return { 
      isValid: false, 
      message: `Password must be at least ${VALIDATION.PASSWORD_MIN_LENGTH} characters` 
    };
  }
  
  if (password.length > VALIDATION.PASSWORD_MAX_LENGTH) {
    return { 
      isValid: false, 
      message: `Password must not exceed ${VALIDATION.PASSWORD_MAX_LENGTH} characters` 
    };
  }
  
  return { isValid: true, message: '' };
};

/**
 * Validate name
 * @param {string} name - Name to validate
 * @returns {object} - { isValid: boolean, message: string }
 */
export const validateName = (name) => {
  if (!name || typeof name !== 'string') {
    return { isValid: false, message: 'Name is required' };
  }
  
  const trimmedName = name.trim();
  
  if (trimmedName.length < VALIDATION.NAME_MIN_LENGTH) {
    return { 
      isValid: false, 
      message: `Name must be at least ${VALIDATION.NAME_MIN_LENGTH} characters` 
    };
  }
  
  if (trimmedName.length > VALIDATION.NAME_MAX_LENGTH) {
    return { 
      isValid: false, 
      message: `Name must not exceed ${VALIDATION.NAME_MAX_LENGTH} characters` 
    };
  }
  
  return { isValid: true, message: '' };
};

/**
 * Format error message from API response
 * @param {object} error - Axios error object
 * @returns {string} - Formatted error message
 */
export const formatErrorMessage = (error) => {
  // Network error
  if (!error.response) {
    return ERROR_MESSAGES.NETWORK_ERROR;
  }

  const { status, data } = error.response;

  // Validation errors - Prioritize detailed errors
  if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors.map(err => err.message || err.msg).join('. '); 
  }

  // Use backend error message if available
  if (data?.message) {
    return data.message;
  }

  // Default messages based on status code
  switch (status) {
    case 400:
      return ERROR_MESSAGES.VALIDATION_ERROR;
    case 401:
      return ERROR_MESSAGES.UNAUTHORIZED;
    case 403:
      return ERROR_MESSAGES.FORBIDDEN;
    case 404:
      return 'Resource not found';
    case 409:
      return 'Resource already exists';
    case 500:
    case 502:
    case 503:
      return ERROR_MESSAGES.SERVER_ERROR;
    default:
      return ERROR_MESSAGES.UNKNOWN_ERROR;
  }
};

/**
 * Store data in localStorage safely
 * @param {string} key - Storage key
 * @param {any} value - Value to store
 */
export const setLocalStorage = (key, value) => {
  try {
    if (typeof window !== 'undefined') {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
    }
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error storing to localStorage:', error);
    }
  }
};

/**
 * Get data from localStorage safely
 * @param {string} key - Storage key
 * @returns {any} - Parsed value or null
 */
export const getLocalStorage = (key) => {
  try {
    if (typeof window !== 'undefined') {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    }
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error reading from localStorage:', error);
    }
    return null;
  }
};

/**
 * Remove data from localStorage safely
 * @param {string} key - Storage key
 */
export const removeLocalStorage = (key) => {
  try {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(key);
    }
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error removing from localStorage:', error);
    }
  }
};

/**
 * Clear all localStorage
 */
export const clearLocalStorage = () => {
  try {
    if (typeof window !== 'undefined') {
      localStorage.clear();
    }
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error clearing localStorage:', error);
    }
  }
};

// NOTE: Role check functions (hasRole, isAdmin, isTeacher, isStudent) 
// are available in AuthContext. Use useAuth() hook instead:
// const { hasRole, canAccess } = useAuth();

/**
 * Capitalize first letter of string
 * @param {string} str - String to capitalize
 * @returns {string}
 */
export const capitalizeFirst = (str) => {
  if (!str || typeof str !== 'string') return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Debounce function execution
 * @param {function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {function}
 */
export const debounce = (func, wait = 300) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Truncate string to specified length
 * @param {string} str - String to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string}
 */
export const truncateString = (str, maxLength = 50) => {
  if (!str || typeof str !== 'string') return '';
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength) + '...';
};

/**
 * Format date to YYYY-MM-DD string
 * @param {string|Date} date - Date to format
 * @returns {string}
 */
export const formatDate = (date) => {
  if (!date) return 'N/A';
  try {
    // Handle ISO string directly to avoid timezone conversion issues
    if (typeof date === 'string' && date.includes('T')) {
      // Extract just the date part from ISO string (YYYY-MM-DD)
      return date.split('T')[0];
    }
    
    // Fallback for regular Date objects
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  } catch (error) {
    return 'N/A';
  }
};

/**
 * Check if value is empty (null, undefined, empty string, empty array, empty object)
 * @param {any} value - Value to check
 * @returns {boolean}
 */
export const isEmpty = (value) => {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
};
