'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/common/Button';
import GradingSection from '@/components/grades/GradingSection';
import SubmissionInfo from '@/components/submissions/SubmissionInfo';
import { useSubmissionDetails } from '@/hooks/useSubmissionDetails';
import { useGrading } from '@/hooks/useGrading';
import { useAuth } from '@/hooks/useAuth';

export default function SubmissionDetailsPage({ params }) {
    const { id: assignmentId, submissionId } = use(params);
    const router = useRouter();
    const { user } = useAuth();
    
    // Custom Hooks
    const { 
        submission, 
        loading: submissionLoading, 
        handlers: submissionHandlers 
    } = useSubmissionDetails(submissionId);

    const { 
        grade, 
        loading: gradeLoading, 
        saving,
        isEditing,
        formData,
        handlers: gradingHandlers 
    } = useGrading(submissionId);

    // Provide feedback to grading hook manually if needed (e.g. refresh UI)
    // The hooks are independent but they share the same submissionId context.

    if (submissionLoading) return (
        <div className="flex justify-center items-center h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
    );
    
    if (!submission) return (
        <div className="container mx-auto p-8 text-center">
             <p className="text-red-500 text-xl font-semibold">Submission not found</p>
             <Button onClick={() => router.back()} className="mt-4">Go Back</Button>
        </div>
    );

    return (
        <div className="container mx-auto px-4 py-8">
            <Button onClick={() => router.back()} variant="secondary" className="mb-4">
                 &larr; Back to Assignment
            </Button>
            
            <SubmissionInfo 
                submission={submission} 
                onDownload={submissionHandlers.onDownload}
            >
                {/* Nest Grading Section inside Submission Info Card */}
                <GradingSection 
                    submissionId={submissionId} // Passed although not used by dumb component, good for traceability? No, remove.
                    grade={grade}
                    loading={gradeLoading}
                    saving={saving}
                    isEditing={isEditing}
                    formData={formData}
                    handlers={gradingHandlers}
                    isTeacher={user?.role === 'teacher'}
                    maxScore={submission.assignment_max_score}
                />
            </SubmissionInfo>
        </div>
    );
}
