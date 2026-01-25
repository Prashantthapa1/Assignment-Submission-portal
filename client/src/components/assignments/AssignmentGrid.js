import React from 'react';
import Link from 'next/link';

const AssignmentGrid = ({ assignments, isStudent, isTeacher, createLink }) => {
    if (assignments.length === 0) {
        return (
            <div className="text-center py-20 bg-gray-50 rounded-lg border border-gray-200">
                <h3 className="text-xl font-medium text-gray-900 mb-2">No assignments found</h3>
                <p className="text-gray-500 mb-6">
                    {isTeacher 
                        ? "You haven't created any assignments yet." 
                        : "No assignments are currently available."}
                </p>
                {isTeacher && createLink && (
                    <Link 
                        href={createLink}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition-colors"
                    >
                        Create your first assignment
                    </Link>
                )}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assignments.map((assignment) => (
                <div key={assignment.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200 overflow-hidden flex flex-col">
                    <div className="p-5 flex-grow">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="text-xl font-bold text-gray-900 line-clamp-2">{assignment.title}</h3>
                            {!isStudent && (
                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                    assignment.status === 'published' ? 'bg-green-100 text-green-800' :
                                    assignment.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                                    'bg-red-100 text-red-800'
                                }`}>
                                    {assignment.status ? assignment.status.charAt(0).toUpperCase() + assignment.status.slice(1) : ''}
                                </span>
                            )}
                        </div>
                        <p className="text-gray-600 mb-4 line-clamp-3 text-sm">
                            {assignment.description || 'No description provided.'}
                        </p>
                        
                        <div className="space-y-2 text-sm text-gray-500">
                            <div className="flex items-center justify-between">
                                <div className={`flex items-center ${assignment.is_overdue ? 'text-red-600 font-bold' : ''}`}>
                                    <span className="mr-2">📅</span>
                                    <span>Due: {new Date(assignment.due_date).toLocaleDateString()}</span>
                                    {assignment.is_overdue && <span className="ml-2 text-xs bg-red-100 text-red-800 px-1 rounded">Overdue</span>}
                                </div>
                                {assignment.has_file && (
                                    <span title="Has attachment" className="text-blue-500 text-lg">📎</span>
                                )}
                            </div>
                            <div className="flex items-center">
                                <span className="mr-2">💯</span>
                                <span>Max Score: {assignment.max_score}</span>
                            </div>
                            {assignment.teacher_name && (
                                <div className="flex items-center text-xs text-gray-400 mt-2 pt-2 border-t border-gray-100">
                                    <span>By: {assignment.teacher_name}</span>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="bg-gray-50 px-5 py-3 border-t border-gray-200 mt-auto">
                        <Link 
                            href={`/assignments/${assignment.id}`}
                            className="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center justify-between group"
                        >
                            View Details
                            <span className="transform group-hover:translate-x-1 transition-transform">→</span>
                        </Link>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default AssignmentGrid;
