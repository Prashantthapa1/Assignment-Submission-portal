import React from 'react';
import Button from '../common/Button';

/**
 * StudentSubmissionView
 * Pure UI component for displaying student submission status and form.
 */
export default function StudentSubmissionView({ 
    attemptInfo, 
    assignment, 
    submitting, 
    isFormOpen, 
    submissionContent,
    handlers 
}) {
    const { 
        onFileChange, 
        onContentChange, 
        onToggleForm, 
        onSubmit, 
        onDownload 
    } = handlers;

    // Helper to format date
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString();
    };

    return (
        <div className="mt-8 border-t pt-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-900">Your Submission</h3>
                {attemptInfo && (
                    <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                        Attempts: {attemptInfo.total_attempts} / 3
                    </span>
                )}
            </div>
            
            {/* Display Current Submission if exists */}
            {attemptInfo?.final_submission && (
                <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-4">
                    <div className="flex items-start gap-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <div className="flex-1">
                            <p className="text-green-800 font-medium">Assignment Submitted</p>
                            <p className="text-green-600 text-sm mb-2">
                                Submitted on {formatDate(attemptInfo.final_submission.submitted_at)}
                            </p>
                            
                            {/* File Link */}
                            <button 
                                onClick={() => onDownload(attemptInfo.final_submission.id, attemptInfo.final_submission.file_name)}
                                className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1 mb-2"
                                type="button"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                {attemptInfo.final_submission.file_name}
                            </button>

                            {/* Grade Display */}
                            {attemptInfo.final_submission.grade !== null && (
                                    <div className="mt-2 pt-2 border-t border-green-200">
                                    <p className="text-blue-700 font-bold">
                                        Grade: {attemptInfo.final_submission.grade} / {assignment?.max_score || assignment?.maxScore || '100'}
                                    </p>
                                    {attemptInfo.final_submission.feedback && (
                                        <div className="mt-2">
                                            <p className="text-xs font-semibold uppercase text-gray-500 mb-1">Feedback</p>
                                            <p className="text-gray-900 text-sm whitespace-pre-wrap bg-white p-2 border rounded">
                                                {attemptInfo.final_submission.feedback}
                                            </p>
                                        </div>
                                    )}
                                    </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Submission Action/Form */}
            {attemptInfo?.can_submit_now ? (
                <>
                    {!isFormOpen ? (
                        <Button 
                            onClick={() => onToggleForm(true)}
                            variant="primary"
                            className="w-full md:w-auto"
                        >
                            {attemptInfo.total_attempts > 0 ? 'Resubmit Assignment' : 'Submit Assignment'}
                        </Button>
                    ) : (
                        <div className="bg-white border rounded-lg p-6 shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="text-lg font-medium">New Submission</h4>
                                <button 
                                    onClick={() => onToggleForm(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                    type="button"
                                >
                                    ✕
                                </button>
                            </div>
                            <form onSubmit={onSubmit} className="space-y-4 max-w-lg">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Upload Work
                                    </label>
                                    <input
                                        type="file"
                                        required
                                        onChange={onFileChange}
                                        className="w-full px-4 py-2 border rounded-md text-gray-900 bg-white"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Allowed formats: doc, docx, pdf, xlsx, zip, rar. Max size: 10MB
                                    </p>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Comments (Optional)
                                    </label>
                                    <textarea
                                        className="w-full px-4 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white"
                                        rows="3"
                                        value={submissionContent || ''}
                                        onChange={onContentChange}
                                        placeholder="Add any comments for the teacher..."
                                    ></textarea>
                                </div>
                                
                                <div className="flex gap-3">
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        isLoading={submitting}
                                    >
                                        Submit
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() => onToggleForm(false)}
                                        disabled={submitting}
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            </form>
                        </div>
                    )}
                </>
            ) : (
                // If cannot submit, show reason
                attemptInfo?.remaining_attempts === 0 ? (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 text-yellow-800 text-sm">
                        Maximum number of attempts (3) reached.
                    </div>
                ) : (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 text-yellow-800 text-sm">
                        {assignment?.status !== 'published' ? (
                            <span>Assignment is not accepting submissions (Status: {assignment?.status || 'Unknown'}).</span>
                        ) : (
                            <span>The due date has passed or the assignment is closed. 
                                (Due: {new Date(assignment?.due_date).toLocaleDateString()})
                            </span>
                        )}
                    </div>
                )
            )}
        </div>
    );
}
