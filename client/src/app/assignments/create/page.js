'use client';

import { useAuth } from '../../../hooks/useAuth';
import { useCreateAssignment } from '../../../hooks/useCreateAssignment';
import AssignmentForm from '../../../components/assignments/AssignmentForm';

/**
 * CreateAssignmentPage (Controller)
 * Connects the 'useCreateAssignment' hook to the 'AssignmentForm' UI.
 */
export default function CreateAssignmentPage() {
    const { user } = useAuth();

    // Use the Custom Hook to get state and handlers
    const { 
        formData, 
        loading, 
        handleChange, 
        handleSubmit, 
        handleCancel 
    } = useCreateAssignment();

    // Role Guard (Optional: could be moved to a Higher Order Component)
    if (user?.role !== 'teacher') {
        return <div className="p-8 text-center">Only teachers can access this page.</div>;
    }

    // Connect logic to UI
    return (
        <AssignmentForm
            title="Create New Assignment"
            formData={formData}
            loading={loading}
            onChange={handleChange}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            submitLabel="Create Assignment"
        />
    );
}
