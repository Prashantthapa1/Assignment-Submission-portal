'use client';

import React, { useState, useEffect } from 'react';
import Input from '../common/Input';
import Button from '../common/Button';

const ChangePasswordForm = ({ onSubmit, loading, error, success }) => {
    const [formData, setFormData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const [validationErrors, setValidationErrors] = useState({});

    // Reset form on success
    useEffect(() => {
        if (success) {
            setFormData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
            });
            setValidationErrors({});
        }
    }, [success]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        
        // Clear errors
        if (validationErrors[name]) {
            setValidationErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setValidationErrors({});

        // Basic client-side validation for immediate feedback
        const errors = {};
        if (!formData.currentPassword) errors.currentPassword = 'Required';
        if (!formData.newPassword) errors.newPassword = 'Required';
        if (formData.newPassword !== formData.confirmPassword) errors.confirmPassword = 'Passwords do not match';

        if (Object.keys(errors).length > 0) {
            setValidationErrors(errors);
            return;
        }

        onSubmit(formData);
    };

    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden mt-8">
            <div className="bg-gray-800 px-6 py-4">
                <h2 className="text-xl font-bold text-white flex items-center">
                    <span className="mr-2">🔒</span> Security Settings
                </h2>
            </div>
            
            <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Change Password</h3>
                
                {error && (
                    <div className="mb-4 p-3 bg-red-50 text-red-700 border border-red-200 rounded-md text-sm">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-4 p-3 bg-green-50 text-green-700 border border-green-200 rounded-md text-sm">
                        Password changed successfully!
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
                    <Input
                        label="Current Password"
                        name="currentPassword"
                        type="password"
                        value={formData.currentPassword}
                        onChange={handleChange}
                        error={validationErrors.currentPassword}
                        disabled={loading}
                    />

                    <Input
                        label="New Password"
                        name="newPassword"
                        type="password"
                        value={formData.newPassword}
                        onChange={handleChange}
                        error={validationErrors.newPassword}
                        disabled={loading}
                    />

                    <Input
                        label="Confirm New Password"
                        name="confirmPassword"
                        type="password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        error={validationErrors.confirmPassword}
                        disabled={loading}
                    />

                    <div className="pt-2">
                        <Button 
                            type="submit" 
                            variant="primary" 
                            isLoading={loading}
                        >
                            Update Password
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ChangePasswordForm;
