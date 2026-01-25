import React from 'react';
import Button from '@/components/common/Button';

const AssignmentActions = ({ assignment, stats, actions, isTeacher }) => {
    if (!isTeacher || !assignment) return null;

    // Check if grading is complete to allow publishing grades
    // logic copied from original file
    const allGraded = stats && (stats.grading_complete === true || (stats.graded_count === stats.submitted_count && stats.submitted_count > 0));
    const canPublishGrades = allGraded && assignment.status === 'closed';

    return (
        <div className="flex flex-wrap gap-2 mt-4 md:mt-0 items-center justify-end mb-6">
            {assignment.status === 'draft' && (
                <Button onClick={() => actions.changeStatus('publish')} variant="success" size="sm">
                    Publish Assignment
                </Button>
            )}
            
            {/* Publish Grades Button */}
            {assignment.status !== 'draft' && (
                <div className="relative group">
                    <div className={(!canPublishGrades || assignment.grades_published) ? "cursor-not-allowed" : ""}>
                        <Button 
                            onClick={actions.publishGrades} 
                            variant="primary" 
                            size="sm"
                            disabled={!canPublishGrades || assignment.grades_published}
                            className={(!canPublishGrades || assignment.grades_published) ? "opacity-50 pointer-events-none" : ""}
                        >
                            Publish Grades
                        </Button>
                    </div>
                    
                    {assignment.grades_published && (
                        <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block w-max text-xs bg-gray-800 text-white p-2 rounded shadow-lg z-10">
                            Grades published
                        </div>
                    )}

                    {!assignment.grades_published && !canPublishGrades && (
                        <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block w-48 text-xs bg-gray-800 text-white p-2 rounded shadow-lg z-10">
                            Can only publish grades when assignment is closed and all submissions are graded.
                        </div>
                    )}
                </div>
            )}

            {assignment.status === 'published' && (
                <Button onClick={() => actions.changeStatus('close')} variant="warning" size="sm">
                    Close Submissions
                </Button>
            )}

            {assignment.status === 'closed' && (
                <Button onClick={() => actions.changeStatus('reopen')} variant="secondary" size="sm">
                    Reopen Submissions
                </Button>
            )}

            <Button onClick={actions.delete} variant="danger" size="sm" className="ml-2">
                Delete
            </Button>
        </div>
    );
};

export default AssignmentActions;
