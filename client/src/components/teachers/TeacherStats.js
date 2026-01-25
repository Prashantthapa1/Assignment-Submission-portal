import React from 'react';

const TeacherStats = ({ assignments }) => {
    if (!assignments) return null;

    const totalAssignments = assignments.length;
    const activeAssignments = assignments.filter(a => a.status === 'published').length;
    const closedAssignments = assignments.filter(a => a.status === 'closed').length;
    const draftAssignments = assignments.filter(a => a.status === 'draft').length;

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 text-center">
                <span className="text-3xl font-bold text-gray-800">{totalAssignments}</span>
                <p className="text-sm text-gray-500 mt-1 uppercase tracking-wide">Total</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 text-center">
                <span className="text-3xl font-bold text-green-600">{activeAssignments}</span>
                <p className="text-sm text-gray-500 mt-1 uppercase tracking-wide">Published</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 text-center">
                <span className="text-3xl font-bold text-red-600">{closedAssignments}</span>
                <p className="text-sm text-gray-500 mt-1 uppercase tracking-wide">Closed</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 text-center">
                <span className="text-3xl font-bold text-yellow-600">{draftAssignments}</span>
                <p className="text-sm text-gray-500 mt-1 uppercase tracking-wide">Drafts</p>
            </div>
        </div>
    );
};

export default TeacherStats;
