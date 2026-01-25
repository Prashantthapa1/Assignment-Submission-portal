import { get, post, patch, del } from './client';
import { API_ENDPOINTS } from '../utils/constants';

/**
 * Create a new assignment
 * @param {object} assignmentData - Assignment data (FormData if file included)
 * @returns {Promise<object>} - Response with assignment data
 * @note Use FormData if including a file, otherwise simple object is fine but backend expects multipart/form-data for file upload usually.
 * If the backend handles simple JSON for creation without file, we can check.
 * However, based on the prompt, "file is optional when creating assignment", so we might want to use FormData to support it in one go if the backend supports it.
 * Backend route: router.post('/create', authorize('teacher'), uploadAssignmentFile, handleMulterError, validate(createAssignmentSchema), assignmentController.create);
 * This suggests it handles multipart/form-data.
 */
export const createAssignment = (assignmentData) => {
    // If we are sending FormData, axios sets Content-Type to multipart/form-data automatically
    return post(API_ENDPOINTS.ASSIGNMENTS.CREATE, assignmentData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
};

/**
 * Get all assignments
 * @param {object} params - Query parameters (status, etc.)
 * @returns {Promise<object>} - List of assignments
 */
export const getAssignments = (params = {}) => {
    return get(API_ENDPOINTS.ASSIGNMENTS.BASE, { params });
};

/**
 * Get assignment by ID
 * @param {string} id - Assignment ID
 * @returns {Promise<object>} - Assignment details
 */
export const getAssignment = (id) => {
    return get(API_ENDPOINTS.ASSIGNMENTS.BY_ID(id));
};

/**
 * Update assignment
 * @param {string} id - Assignment ID
 * @param {object} data - Updated data
 * @returns {Promise<object>} - Updated assignment
 */
export const updateAssignment = (id, data) => {
    return patch(API_ENDPOINTS.ASSIGNMENTS.BY_ID(id), data);
};

/**
 * Get teacher statistics
 * @returns {Promise<object>} - Teacher stats
 */
export const getTeacherStats = () => {
    return get(`${API_ENDPOINTS.ASSIGNMENTS.BASE}/my-stats`);
};

/**
 * Delete assignment
 * @param {string} id - Assignment ID
 * @returns {Promise<object>}
 */
export const deleteAssignment = (id) => {
    return del(API_ENDPOINTS.ASSIGNMENTS.BY_ID(id));
};

/**
 * Publish assignment
 * @param {string} id - Assignment ID
 * @returns {Promise<object>}
 */
export const publishAssignment = (id) => {
    return patch(`${API_ENDPOINTS.ASSIGNMENTS.BY_ID(id)}/publish`);
};

/**
 * Close assignment
 * @param {string} id - Assignment ID
 * @returns {Promise<object>}
 */
export const closeAssignment = (id) => {
    return patch(`${API_ENDPOINTS.ASSIGNMENTS.BY_ID(id)}/close`);
};

/**
 * Reopen assignment
 * @param {string} id - Assignment ID
 * @returns {Promise<object>}
 */
export const reopenAssignment = (id) => {
    return patch(`${API_ENDPOINTS.ASSIGNMENTS.BY_ID(id)}/reopen`);
};

/**
 * Get assignment submissions
 * @param {string} id - Assignment ID
 * @param {object} params - Query parameters (search, status, etc.)
 * @returns {Promise<object>} - List of submissions
 */
export const getAssignmentSubmissions = (id, params = {}) => {
    return get(API_ENDPOINTS.ASSIGNMENTS.SUBMISSIONS(id), { params });
};

/**
 * Submit an assignment
 * @param {string} id - Assignment ID
 * @param {FormData} formData - Form data with 'file' and optional 'content'
 * @returns {Promise<object>}
 */
export const submitAssignment = (id, formData) => {
    return post(API_ENDPOINTS.ASSIGNMENTS.SUBMIT(id), formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
};

/**
 * Get student attempt info
 * @param {string} id - Assignment ID
 * @returns {Promise<object>}
 */
export const getAttemptInfo = (id) => {
    return get(API_ENDPOINTS.ASSIGNMENTS.ATTEMPT_INFO(id), {
        params: { t: new Date().getTime() } 
    });
};

/**
 * Download assignment file
 * @param {string} id - Assignment ID
 * @returns {Promise<Blob>} - File blob
 */
export const downloadAssignmentFile = (id) => {
    return get(`${API_ENDPOINTS.ASSIGNMENTS.BY_ID(id)}/download`, {
        responseType: 'blob'
    });
};

/**
 * Upload assignment file
 * @param {string} id - Assignment ID
 * @param {FormData} formData - Form data with 'file' field
 * @returns {Promise<object>}
 */
export const uploadAssignmentFile = (id, formData) => {
    return post(`${API_ENDPOINTS.ASSIGNMENTS.BY_ID(id)}/file`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
};

/**
 * Remove assignment file
 * @param {string} id - Assignment ID
 * @returns {Promise<object>}
 */
export const removeAssignmentFile = (id) => {
    return del(`${API_ENDPOINTS.ASSIGNMENTS.BY_ID(id)}/file`);
};

/**
 * Get assignment statistics (Teacher/Admin only)
 * @param {string} id - Assignment ID
 * @returns {Promise<object>} - Stats object
 */
export const getAssignmentStats = (id) => {
    return get(API_ENDPOINTS.ASSIGNMENTS.STATS(id));
};

/**
 * Publish grades for an assignment
 * @param {string} id - Assignment ID
 * @returns {Promise<object>}
 */
export const publishGrades = (id) => {
    return patch(`${API_ENDPOINTS.ASSIGNMENTS.BY_ID(id)}/publish-grades`);
};

