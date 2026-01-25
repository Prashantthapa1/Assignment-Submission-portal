import { get, post, patch } from './client';
import { API_ENDPOINTS } from '../utils/constants';

/**
 * Get grade for a specific submission
 * @param {string} submissionId 
 * @returns {Promise<object>}
 */
export const getGradeBySubmissionId = (submissionId) => {
    return get(API_ENDPOINTS.GRADES.BY_SUBMISSION(submissionId));
};

/**
 * Submit a new grade
 * @param {string} submissionId 
 * @param {object} data - { score, feedback }
 * @returns {Promise<object>}
 */
export const submitGrade = (submissionId, data) => {
    return post(API_ENDPOINTS.GRADES.SUBMIT(submissionId), data);
};

/**
 * Update an existing grade
 * @param {string} submissionId 
 * @param {object} data - { score, feedback }
 * @returns {Promise<object>}
 */
export const updateGrade = (submissionId, data) => {
    return patch(API_ENDPOINTS.GRADES.SUBMIT(submissionId), data);
};

/**
 * Get my grades (Student)
 * @returns {Promise<object>}
 */
export const getMyGrades = () => {
    return get(API_ENDPOINTS.GRADES.MY_GRADES);
};

/**
 * Get student grades (Teacher/Admin)
 * @param {string} studentId
 * @returns {Promise<object>}
 */
export const getStudentGrades = (studentId) => {
    return get(`/grades/student/${studentId}`); 
};
