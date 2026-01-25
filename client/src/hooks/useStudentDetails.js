/**
 * useStudentDetails Hook
 * Manages fetching student profile and grade data
 */

import { useState, useEffect, useCallback } from 'react';
import { getUserById } from '../lib/api/users';
import { getStudentGrades } from '../lib/api/grades';
import { useToast } from './useToast';

export const useStudentDetails = (studentId) => {
    const [student, setStudent] = useState(null);
    const [grades, setGrades] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { showToast } = useToast();

    const fetchStudentData = useCallback(async () => {
        if (!studentId) return;
        
        try {
            setLoading(true);
            setError(null);
            // Fetch User Details and Grades in parallel
            const [userRes, gradesRes] = await Promise.allSettled([
                getUserById(studentId),
                getStudentGrades(studentId)
            ]);

            // Handle User Data
            if (userRes.status === 'fulfilled' && userRes.value?.data?.user) {
                setStudent(userRes.value.data.user);
            } else {
                throw new Error("Failed to load student profile");
            }

            // Handle Grades
            if (gradesRes.status === 'fulfilled' && gradesRes.value?.data) {
                setGrades(gradesRes.value.data);
            } else if (gradesRes.status === 'rejected') {
                console.warn("Failed to load grades:", gradesRes.reason);
                // We don't fail the whole page if grades fail, just log it
            }

        } catch (error) {
            // console.error("Error fetching student details", error);
            setError(error.message || "Failed to load data");
            showToast("Failed to load student details", "error");
        } finally {
            setLoading(false);
        }
    }, [studentId, showToast]);

    useEffect(() => {
        fetchStudentData();
    }, [fetchStudentData]);

    return {
        student,
        grades,
        loading,
        error,
        refresh: fetchStudentData
    };
};
