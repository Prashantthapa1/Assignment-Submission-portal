import React, { useEffect, useState } from 'react';
import { USER_ROLES, ROLE_LABELS } from '../../lib/utils/constants';

const UserFilters = ({ filters, onFilterChange, onSearch, loading }) => {
    // Local state for search to allow typing without updating parent filter immediately if we wanted, 
    // but here we are binding directly to parent filter state as per original code.
    
    return (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
                {/* Search */}
                <div className="flex-1">
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={filters.search}
                        onChange={(e) => onFilterChange('search', e.target.value)}
                        className="flex-1 w-full px-4 py-2 border border-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                        onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                    />
                </div>
                
                {/* Role Filter */}
                <div className="w-full md:w-48">
                    <select
                        value={filters.role}
                        onChange={(e) => onFilterChange('role', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    >
                        <option value="">All Roles</option>
                        <option value={USER_ROLES.ADMIN}>{ROLE_LABELS[USER_ROLES.ADMIN]}</option>
                        <option value={USER_ROLES.TEACHER}>{ROLE_LABELS[USER_ROLES.TEACHER]}</option>
                        <option value={USER_ROLES.STUDENT}>{ROLE_LABELS[USER_ROLES.STUDENT]}</option>
                    </select>
                </div>

                {/* Sort By */}
                <div className="w-full md:w-40">
                    <select
                        value={filters.sortBy}
                        onChange={(e) => onFilterChange('sortBy', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    >
                        <option value="created_at">Date Created</option>
                        <option value="name">Name</option>
                        <option value="email">Email</option>
                    </select>
                </div>

                {/* Sort Order */}
                <div className="w-full md:w-32">
                    <select
                        value={filters.sortOrder}
                        onChange={(e) => onFilterChange('sortOrder', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                    >
                        <option value="DESC">Newest</option>
                        <option value="ASC">Oldest</option>
                    </select>
                </div>
                
                {/* Search Button */}
                <button
                    onClick={onSearch}
                    disabled={loading}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 flex items-center gap-2"
                >
                    {loading && (
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                    )}
                    Search
                </button>
            </div>
        </div>
    );
};

export default UserFilters;
