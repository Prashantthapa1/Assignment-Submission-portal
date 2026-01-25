import { get, del } from './client';
import { API_ENDPOINTS } from '../utils/constants';

/**
 * Get submission by ID
 * @param {string} id - Submission ID
 * @returns {Promise<object>} - Submission details
 */
export const getSubmissionById = (id) => {
    return get(API_ENDPOINTS.SUBMISSIONS.BY_ID(id));
};

/**
 * Delete submission
 * @param {string} id - Submission ID
 * @returns {Promise<object>}
 */
export const deleteSubmission = (id) => {
    return del(API_ENDPOINTS.SUBMISSIONS.BY_ID(id));
};

/**
 * Download submission file
 * @param {string} id - Submission ID
 * @returns {Promise<Blob>} - File blob
 */
export const downloadSubmissionFile = (id) => {
    return get(API_ENDPOINTS.SUBMISSIONS.DOWNLOAD(id), {
        responseType: 'blob'
    });
};
