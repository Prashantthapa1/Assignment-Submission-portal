/**
 * Axios API Client
 * Centralized axios instance with interceptors for request/response handling
 */

import axios from 'axios';
import { 
  API_BASE_URL, 
  REQUEST_TIMEOUT, 
  HTTP_STATUS,
  ERROR_MESSAGES,
  ROUTES,
  API_ENDPOINTS
} from '../utils/constants';
import { formatErrorMessage } from '../utils/helpers';

// Flag to prevent multiple refresh requests
let isRefreshing = false;
// Queue of failed requests to retry after token refresh
let failedQueue = [];

/**
 * Process the queue of failed requests
 */
const processQueue = (error, success = false) => {
  failedQueue.forEach(prom => {
    if (success) {
      prom.resolve();
    } else {
      prom.reject(error);
    }
  });
  failedQueue = [];
};

/**
 * Create axios instance with default config
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT,
  withCredentials: true, // Important: Send cookies with requests
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

/**
 * Request Interceptor
 * Add any auth tokens or modify requests before sending
 */
apiClient.interceptors.request.use(
  (config) => {
    // Log request in development only
    if (process.env.NODE_ENV === 'development') {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);
    }

    // For JWT in cookies, no need to add Authorization header manually
    
    return config;
  },
  (error) => {
    if (process.env.NODE_ENV === 'development') {
      console.error('[API Request Error]', error);
    }
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Handle responses and errors globally
 */
apiClient.interceptors.response.use(
  (response) => {
    // Log response in development only
    if (process.env.NODE_ENV === 'development') {
      console.log(`[API Response] ${response.status} ${response.config.url}`);
    }

    // Return the data directly for convenience
    return response.data;
  },
  async (error) => {
    const originalRequest = error.config;

    // Log error in development only
    if (process.env.NODE_ENV === 'development') {
      console.error('[API Error]', {
        url: originalRequest?.url,
        method: originalRequest?.method,
        status: error.response?.status,
        message: error.response?.data?.message || error.message,
      });
    }

    // Handle network errors
    if (!error.response) {
      if (process.env.NODE_ENV === 'development') {
        console.error('[Network Error]', error.message);
      }
      return Promise.reject({
        message: ERROR_MESSAGES.NETWORK_ERROR,
        status: null,
        error,
      });
    }

    const { status } = error.response;

    // Handle 401 Unauthorized - Token expired or invalid
    if (status === HTTP_STATUS.UNAUTHORIZED) {
      // If this is already a refresh token request, redirect to login
      if (originalRequest.url?.includes('/refresh-token')) {
        if (typeof window !== 'undefined') {
          localStorage.clear();
          window.location.href = ROUTES.LOGIN;
        }
        return Promise.reject(error);
      }

      // Prevent retry loop
      if (originalRequest._retry) {
        if (typeof window !== 'undefined') {
          localStorage.clear();
          window.location.href = ROUTES.LOGIN;
        }
        return Promise.reject(error);
      }

      // If already refreshing, queue this request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => apiClient(originalRequest))
          .catch(err => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Attempt to refresh the token
        await apiClient.post(API_ENDPOINTS.AUTH.REFRESH_TOKEN);
        
        // Token refreshed successfully, process queued requests
        processQueue(null, true);
        isRefreshing = false;
        
        // Retry the original request
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed, clear queue and redirect to login
        processQueue(refreshError, false);
        isRefreshing = false;
        
        if (typeof window !== 'undefined') {
          localStorage.clear();
          window.location.href = ROUTES.LOGIN;
        }
        return Promise.reject(refreshError);
      }
    }

    // Handle 403 Forbidden
    if (status === HTTP_STATUS.FORBIDDEN) {
      if (process.env.NODE_ENV === 'development') {
        console.error('[Forbidden]', ERROR_MESSAGES.FORBIDDEN);
      }
    }

    // Handle 500+ Server errors
    if (status >= HTTP_STATUS.INTERNAL_SERVER_ERROR) {
      if (process.env.NODE_ENV === 'development') {
        console.error('[Server Error]', ERROR_MESSAGES.SERVER_ERROR);
      }
    }

    // Format error message and reject
    const errorMessage = formatErrorMessage(error);
    return Promise.reject({
      message: errorMessage,
      status: status,
      data: error.response.data,
      error,
    });
  }
);

/**
 * Helper function to handle API errors consistently
 * @param {Error} error - Error object from axios
 * @param {string} defaultMessage - Default message if no specific error
 * @returns {string} - Error message
 */
export const handleApiError = (error, defaultMessage = ERROR_MESSAGES.UNKNOWN_ERROR) => {
  if (error.message) {
    return error.message;
  }
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  return defaultMessage;
};

/**
 * Generic GET request
 * @param {string} url - Endpoint URL
 * @param {object} config - Axios config
 * @returns {Promise}
 */
export const get = (url, config = {}) => {
  return apiClient.get(url, config);
};

/**
 * Generic POST request
 * @param {string} url - Endpoint URL
 * @param {object} data - Request body
 * @param {object} config - Axios config
 * @returns {Promise}
 */
export const post = (url, data = {}, config = {}) => {
  return apiClient.post(url, data, config);
};

/**
 * Generic PUT request
 * @param {string} url - Endpoint URL
 * @param {object} data - Request body
 * @param {object} config - Axios config
 * @returns {Promise}
 */
export const put = (url, data = {}, config = {}) => {
  return apiClient.put(url, data, config);
};

/**
 * Generic PATCH request
 * @param {string} url - Endpoint URL
 * @param {object} data - Request body
 * @param {object} config - Axios config
 * @returns {Promise}
 */
export const patch = (url, data = {}, config = {}) => {
  return apiClient.patch(url, data, config);
};

/**
 * Generic DELETE request
 * @param {string} url - Endpoint URL
 * @param {object} config - Axios config
 * @returns {Promise}
 */
export const del = (url, config = {}) => {
  return apiClient.delete(url, config);
};

export default apiClient;
