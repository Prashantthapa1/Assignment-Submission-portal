import React from 'react';

const TeacherDashboardStats = ({ stats }) => {
    if (!stats) return null;

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <p className="text-sm text-gray-500 font-medium">Total Assignments</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <p className="text-sm text-gray-500 font-medium">Drafts</p>
                <p className="text-2xl font-bold text-yellow-600 mt-1">{stats.draft}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <p className="text-sm text-gray-500 font-medium">Published</p>
                <p className="text-2xl font-bold text-green-600 mt-1">{stats.published}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <p className="text-sm text-gray-500 font-medium">Closed</p>
                <p className="text-2xl font-bold text-red-600 mt-1">{stats.closed}</p>
            </div>
        </div>
    );
};

export default TeacherDashboardStats;
