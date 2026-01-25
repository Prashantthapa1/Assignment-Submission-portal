'use client';

import { useState, use } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useAssignmentDetails } from '@/hooks/useAssignmentDetails';
import AssignmentHeader from '@/components/assignments/details/AssignmentHeader';
import AssignmentActions from '@/components/assignments/details/AssignmentActions';
import AssignmentContent from '@/components/assignments/details/AssignmentContent';
import SubmissionSection from '@/components/assignments/details/SubmissionSection';
import EditAssignmentForm from '@/components/assignments/details/EditAssignmentForm';

export default function AssignmentDetailsPage({ params }) {
    const { id } = use(params);
    const { user } = useAuth();
    
    // UI State for this page
    const [isEditing, setIsEditing] = useState(false);
    const [stats, setStats] = useState(null);

    // Business Logic Hook
    const { 
        assignment, 
        loading, 
        saving,
        statusActions,
        updateAssignment,
        fileActions
    } = useAssignmentDetails(id);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!assignment) return null;

    const isTeacher = user?.role === 'teacher' || user?.role === 'admin';
    const isStudent = user?.role === 'student';

    const handleSave = async (data, file) => {
        const success = await updateAssignment(data, file);
        if (success) {
            setIsEditing(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="bg-white rounded-lg shadow-md p-6">
                
                {isEditing ? (
                    <EditAssignmentForm 
                        assignment={assignment}
                        onSave={handleSave}
                        onCancel={() => setIsEditing(false)}
                        saving={saving}
                    />
                ) : (
                    <>
                        <AssignmentHeader 
                            assignment={assignment}
                            isTeacher={isTeacher}
                            isEditing={isEditing}
                            onEdit={() => setIsEditing(true)}
                        />

                        {isTeacher && (
                            <AssignmentActions 
                                assignment={assignment}
                                stats={stats}
                                actions={statusActions}
                                isTeacher={isTeacher}
                            />
                        )}

                        <AssignmentContent 
                            assignment={assignment}
                            fileActions={fileActions}
                            isTeacher={isTeacher}
                        />

                        <SubmissionSection 
                            assignmentId={id}
                            isTeacher={isTeacher}
                            isStudent={isStudent}
                            onStatsUpdate={setStats}
                        />
                    </>
                )}
            </div>
        </div>
    );
}
