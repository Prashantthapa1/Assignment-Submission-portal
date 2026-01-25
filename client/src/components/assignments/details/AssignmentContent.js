import React from 'react';
import Button from '@/components/common/Button';

const AssignmentContent = ({ assignment, fileActions, isTeacher }) => {
    return (
        <div className="mb-8">
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-100 mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Description</h3>
                <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
                    {assignment.description || 'No description provided.'}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
                    <h3 className="text-md font-semibold text-gray-800 mb-2 flex items-center">
                        <span className="mr-2">📅</span> Due Date
                    </h3>
                    <p className={`text-lg ${assignment.is_overdue ? 'text-red-600 font-medium' : 'text-gray-700'}`}>
                        {new Date(assignment.due_date).toLocaleString()}
                        {assignment.is_overdue && <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded ml-2">Overdue</span>}
                    </p>
                </div>
                
                <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
                    <h3 className="text-md font-semibold text-gray-800 mb-2 flex items-center">
                        <span className="mr-2">💯</span> Maximum Score
                    </h3>
                    <p className="text-lg text-gray-700">{assignment.max_score} points</p>
                </div>
            </div>

            {/* Attachments Section */}
            <div className="mt-6 border-t pt-6">
                <h3 className="text-md font-semibold text-gray-800 mb-3 flex items-center">
                    <span className="mr-2">📎</span> Attachments
                </h3>
                
                {assignment.file_url ? (
                    <div className="flex items-center p-3 bg-blue-50 border border-blue-100 rounded-lg text-blue-700">
                        <span className="text-2xl mr-3">📄</span>
                        <div className="flex-grow overflow-hidden">
                            <p className="font-medium truncate">{assignment.file_name || 'Attached File'}</p>
                            <p className="text-xs text-blue-500">Click download to view</p>
                        </div>
                        <div className="flex gap-2">
                            <Button onClick={fileActions.download} size="sm" variant="outline">
                                Download
                            </Button>
                            {isTeacher && (
                                <Button onClick={fileActions.remove} size="sm" variant="danger">
                                    Remove
                                </Button>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="text-gray-500 italic mb-2">No files attached to this assignment.</div>
                )}

                {/* Upload Action for Teacher if no file exists */}
                {isTeacher && !assignment.file_url && (
                    <div className="mt-2">
                        <label className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                            <span>Upload Attachment</span>
                            <input 
                                type="file" 
                                className="hidden" 
                                onChange={fileActions.uploadDirect}
                            />
                        </label>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AssignmentContent;
