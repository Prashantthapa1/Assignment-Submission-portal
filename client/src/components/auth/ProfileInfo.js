import React from 'react';
import { ROLE_LABELS } from '../../lib/utils/constants';

const ProfileInfo = ({ user }) => {
    if (!user) return null;

    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="bg-blue-600 px-6 py-4">
                <h2 className="text-xl font-bold text-white flex items-center">
                    <span className="mr-2">👤</span> Your Profile
                </h2>
            </div>
            
            <div className="p-6">
                <div className="flex flex-col md:flex-row md:items-start gap-6">
                    {/* Avatar/Initials */}
                    <div className="flex-shrink-0 flex items-center justify-center w-24 h-24 bg-blue-100 text-blue-600 rounded-full text-3xl font-bold border-4 border-white shadow-sm">
                        {user.name ? user.name.charAt(0).toUpperCase() : '?'}
                    </div>
                    
                    {/* User Details */}
                    <div className="flex-grow space-y-4">
                        <div>
                            <h3 className="text-2xl font-bold text-gray-900">{user.name}</h3>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mt-1">
                                {ROLE_LABELS[user.role]}
                            </span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                            <div className="p-3 bg-gray-50 rounded-md">
                                <span className="block text-xs text-gray-500 uppercase tracking-wide font-semibold">Email Address</span>
                                <span className="block text-gray-900 font-medium mt-1">{user.email}</span>
                            </div>
                            
                            <div className="p-3 bg-gray-50 rounded-md">
                                <span className="block text-xs text-gray-500 uppercase tracking-wide font-semibold">User ID</span>
                                <span className="block text-gray-900 font-medium mt-1 font-mono text-sm">{user.id}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileInfo;
