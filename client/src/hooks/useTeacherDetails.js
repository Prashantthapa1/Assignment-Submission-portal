import { useState, useCallback } from 'react';
import { getUserById } from '@/lib/api/users';
import { getAssignments } from '@/lib/api/assignments';
import { useToast } from '@/hooks/useToast';

export function useTeacherDetails() {
    const { addToast } = useToast();
    const [teacher, setTeacher] = useState(null);
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchTeacherDetails = useCallback(async (id) => {
        setLoading(true);
        setError(null);
        try {
            // Fetch User Details and Assignments in parallel
            const [userRes, assignmentsRes] = await Promise.allSettled([
                getUserById(id),
                getAssignments({ teacher_id: id, limit: 100 })
            ]);

            // Handle User Data
            if (userRes.status === 'fulfilled' && userRes.value?.data?.user) {
               setTeacher(userRes.value.data.user);
            } else {
               throw new Error("Failed to load teacher profile");
            }

            // Handle Assignments
            if (assignmentsRes.status === 'fulfilled' && assignmentsRes.value?.data?.assignments) {
                setAssignments(assignmentsRes.value.data.assignments);
            } else if (assignmentsRes.status === 'rejected') {
                console.error("Failed to load assignments", assignmentsRes.reason);
            }

        } catch (err) {
            // console.error("Error fetching teacher details", err);
            setError(err.message || "Failed to load teacher details");
            addToast("Failed to load teacher details", "error");
        } finally {
            setLoading(false);
        }
    }, [addToast]);

    return {
        teacher,
        assignments,
        loading,
        error,
        fetchTeacherDetails
    };
}
