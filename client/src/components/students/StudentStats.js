import React from 'react';

const StudentStats = ({ grades }) => {
    // Calculate stats
    const totalAssignments = grades.length;
    const submittedAssignments = grades.filter(g => g.submission_id).length;
    const gradedAssignments = grades.filter(g => g.score !== null).length;
    const avgScore = gradedAssignments > 0 
        ? (grades.reduce((acc, curr) => acc + Number(curr.score || 0), 0) / gradedAssignments).toFixed(1)
        : 0;
    
    // Calculate completion rate
    const completionRate = totalAssignments > 0 
        ? Math.round((submittedAssignments / totalAssignments) * 100) 
        : 0;

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500">
                <div className="text-sm text-gray-500 font-medium">Total Assignments</div>
                <div className="text-2xl font-bold text-gray-800">{totalAssignments}</div>
            </div>
            
            <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-green-500">
                <div className="text-sm text-gray-500 font-medium">Submitted</div>
                <div className="text-2xl font-bold text-gray-800">{submittedAssignments}</div>
                <div className="text-xs text-green-600 mt-1">{completionRate}% Completion</div>
            </div>
            
            <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-yellow-500">
                <div className="text-sm text-gray-500 font-medium">Graded</div>
                <div className="text-2xl font-bold text-gray-800">{gradedAssignments}</div>
            </div>
            
            <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-purple-500">
                <div className="text-sm text-gray-500 font-medium">Average Score</div>
                <div className="text-2xl font-bold text-gray-800">{avgScore}%</div>
            </div>
        </div>
    );
};

export default StudentStats;
