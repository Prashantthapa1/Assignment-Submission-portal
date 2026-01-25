import Button from '@/components/common/Button';

/**
 * SubmissionInfo (Dumb Component)
 * Displays the details of a student submission along with student info.
 */
export default function SubmissionInfo({ submission, onDownload, children }) {
    if (!submission) return null;

    return (
        <div className="bg-white rounded-lg shadow-md p-6">
            <div className="border-b pb-4 mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Submission Details</h1>
                <p className="text-gray-500 mt-1">Assignment ID: {submission.assignment_id || 'Unknown'}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <h2 className="text-lg font-semibold mb-3 text-gray-800">Student Information</h2>
                    <div className="bg-gray-50 p-4 rounded-md space-y-2 border border-gray-100">
                            <p><span className="font-medium text-gray-600">Name:</span> <span className="text-gray-900">{submission.student_name}</span></p>
                            <p><span className="font-medium text-gray-600">Email:</span> <span className="text-gray-900">{submission.student_email}</span></p>
                    </div>
                </div>

                <div>
                    <h2 className="text-lg font-semibold mb-3 text-gray-800">Submission Info</h2>
                    <div className="bg-gray-50 p-4 rounded-md space-y-2 border border-gray-100">
                            <div className="flex items-center">
                            <span className="font-medium text-gray-600 w-24">Status:</span> 
                            <span className={`px-2 py-1 rounded text-xs font-semibold uppercase ${
                                submission.status === 'late' ? 'bg-red-100 text-red-800' : 
                                submission.status === 'graded' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                            }`}>
                                {submission.status}
                            </span>
                            </div>
                            <p><span className="font-medium text-gray-600">Attempt:</span> <span className="text-gray-900">#{submission.attempt_number}</span></p>
                            <p><span className="font-medium text-gray-600">Submitted:</span> <span className="text-gray-900">{new Date(submission.submitted_at).toLocaleString()}</span></p>
                            <div className="flex items-center">
                            <span className="font-medium text-gray-600 w-24">Final:</span> 
                            {submission.is_final ? (
                                <span className="text-green-600 font-bold text-sm">Yes</span>
                            ) : (
                                <span className="text-gray-500 text-sm">No</span>
                            )}
                            </div>
                    </div>
                </div>
            </div>

            <div className="mt-8">
                <h2 className="text-lg font-semibold mb-3 text-gray-800">Submitted File</h2>
                <div className="border border-gray-200 p-4 rounded-md flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-4">
                        <div className="bg-blue-100 p-2 rounded">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <div>
                            <p className="font-medium text-gray-900">{submission.file_name}</p>
                            <p className="text-sm text-gray-500">{(submission.file_size / 1024).toFixed(2)} KB</p>
                        </div>
                    </div>
                    <Button onClick={onDownload} variant="primary" size="sm" className="flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Download
                    </Button>
                </div>
            </div>

            {submission && (
                <div className="mt-8">
                    <h2 className="text-lg font-semibold mb-3 text-gray-800">Additional Content</h2>
                    <div className="bg-gray-50 p-4 rounded-md whitespace-pre-wrap text-gray-700 border border-gray-100">
                        {(() => {
                           try {
                                const parsedContent = JSON.parse(submission.content);
                                return parsedContent.content || "N/A";
                           } catch (e) {
                                return submission.content || "N/A";
                           }
                        })()}
                    </div>
                </div>
            )}
            
            {children}
        </div>
    );
}
