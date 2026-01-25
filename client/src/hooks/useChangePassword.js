/**
 * useChangePassword Hook
 * Manages the password change process
 */

import { useState } from 'react';
import authAPI from '../lib/api/auth';
import { validatePassword } from '../lib/utils/helpers';
import { useToast } from './useToast';

export const useChangePassword = (userId) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const { addToast } = useToast();

    /**
     * Change user password
     * @param {object} data - { currentPassword, newPassword, confirmPassword }
     * @returns {Promise<boolean>} Success status
     */
    const changePassword = async (data) => {
        setLoading(true);
        setError(null);
        setSuccess(false);

        // Validation
        if (!data.currentPassword) {
            setError('Current password is required');
            setLoading(false);
            return false;
        }

        const passwordValidation = validatePassword(data.newPassword);
        if (!passwordValidation.isValid) {
            setError(passwordValidation.message);
            setLoading(false);
            return false;
        }

        if (data.newPassword !== data.confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return false;
        }

        try {
            await authAPI.changePassword(userId, data);
            setSuccess(true);
            addToast('Password changed successfully!', 'success');
            return true;
        } catch (err) {
            const errorMessage = err.response?.data?.message || err.message || 'Failed to change password';
            setError(errorMessage);
            addToast(errorMessage, 'error');
            return false;
        } finally {
            setLoading(false);
        }
    };

    const resetState = () => {
        setError(null);
        setSuccess(false);
    };

    return {
        changePassword,
        loading,
        error,
        success,
        resetState
    };
};
