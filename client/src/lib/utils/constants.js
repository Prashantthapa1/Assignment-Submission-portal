/**
 * Application Constants
 * Centralized configuration for the application
 */

// API Configuration
// Ensure URL has protocol if missing (common in some deployment environments like Render providing just host)
const getApiUrl = () => {
    let url = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    if (!url.startsWith('http')) {
        url = `https://${url}`;
    }
    // Ensure it doesn't duplicate /api if already present (though usually it's base host)
    if (!url.endsWith('/api')) {
        url = `${url}/api`;
    }
    return url;
};
export const API_BASE_URL = getApiUrl();

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    PROFILE: '/auth/profile',
    REFRESH_TOKEN: '/auth/refresh-token',
    CHANGE_PASSWORD: (id) => `/auth/change-password/${id}`,
  },
  USERS: {
    BASE: '/users',
    BY_ID: (id) => `/users/${id}`,
  },
  DASHBOARD: {
    STATS: '/dashboard/stats',
  },
  ASSIGNMENTS: {
    BASE: '/assignments',
    CREATE: '/assignments/create',
    BY_ID: (id) => `/assignments/${id}`,
    SUBMIT: (id) => `/assignments/${id}/submit`,
    ATTEMPT_INFO: (id) => `/assignments/${id}/attempt-info`,
    SUBMISSIONS: (id) => `/assignments/${id}/submissions`,
    STATS: (id) => `/assignments/${id}/submissions/stats`,
  },
  SUBMISSIONS: {
    BASE: '/submissions',
    BY_ID: (id) => `/submissions/${id}`,
    DOWNLOAD: (id) => `/submissions/${id}/download`,
  },
  GRADES: {
    MY_GRADES: '/grades/my',
    BY_SUBMISSION: (id) => `/grades/submission/${id}`,
    SUBMIT: (id) => `/grades/submission/${id}`, // POST to create | PATCH to update
  },
};

// User Roles
export const USER_ROLES = {
  ADMIN: 'admin',
  TEACHER: 'teacher',
  STUDENT: 'student',
};

// Role Display Names
export const ROLE_LABELS = {
  [USER_ROLES.ADMIN]: 'Administrator',
  [USER_ROLES.TEACHER]: 'Teacher',
  [USER_ROLES.STUDENT]: 'Student',
};

// Local Storage Keys
export const USER_KEY = 'user_data';

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'Your session has expired. Please login again.',
  FORBIDDEN: 'You do not have permission to access this resource.',
  SERVER_ERROR: 'Something went wrong. Please try again later.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  UNKNOWN_ERROR: 'An unexpected error occurred.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN: 'Login successful!',
  LOGOUT: 'Logged out successfully.',
  REGISTER: 'Registration successful! Please login.',
  PASSWORD_CHANGED: 'Password changed successfully.',
  PROFILE_UPDATED: 'Profile updated successfully.',
};

// Validation Rules
export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 6,
  PASSWORD_MAX_LENGTH: 50,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 50,
};

// Route Paths
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  USERS: '/users',
  REPORTS: '/reports',
  STUDENTS: '/students',
  ASSIGNMENTS: '/assignments',
  CREATE_ASSIGNMENT: '/assignments/create',
};

// Protected Routes (require authentication)
export const PROTECTED_ROUTES = [
  ROUTES.DASHBOARD,
  ROUTES.PROFILE,
  ROUTES.USERS,
  ROUTES.STUDENTS,
  ROUTES.ASSIGNMENTS,
  ROUTES.CREATE_ASSIGNMENT,
];

// Public Routes (accessible without authentication)
export const PUBLIC_ROUTES = [
  ROUTES.LOGIN,
  ROUTES.REGISTER,
];

// Request Timeout (milliseconds)
export const REQUEST_TIMEOUT = 30000; // 30 seconds
