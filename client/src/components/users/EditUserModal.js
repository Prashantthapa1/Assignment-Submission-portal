import React from 'react';

const EditUserModal = ({ 
    isOpen, 
    onClose, 
    onSave, 
    editForm, 
    onInputChange, 
    loading, 
    error 
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
                <h2 className="text-xl font-semibold mb-4 text-gray-900">Edit User</h2>
                
                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                        <p className="text-sm text-red-800">{error}</p>
                    </div>
                )}
                
                <div className="space-y-4">
                    {/* Name Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            Name
                        </label>
                        <input
                            type="text"
                            value={editForm.name}
                            onChange={(e) => onInputChange('name', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-400 text-gray-900 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter name"
                        />
                    </div>
                    
                    {/* Email Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            Email
                        </label>
                        <input
                            type="email"
                            value={editForm.email}
                            onChange={(e) => onInputChange('email', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-400 text-gray-900 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter email"
                        />
                    </div>
                    
                    {/* Role Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                            Role
                        </label>
                        <select
                            value={editForm.role}
                            onChange={(e) => onInputChange('role', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-400 text-gray-900 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="student">Student</option>
                            <option value="teacher">Teacher</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                </div>
                
                {/* Modal Actions */}
                <div className="flex justify-end space-x-3 mt-6">
                    <button
                        onClick={onClose}
                        disabled={loading}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-md transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onSave}
                        disabled={loading}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditUserModal;
