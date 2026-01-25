import { useState, useEffect, useCallback } from 'react';
import { getGradeBySubmissionId, submitGrade, updateGrade } from '../lib/api/grades';
import { useToast } from './useToast';

/**
 * useGrading Hook
 * Manages fetching, creating, and updating grades for a submission.
 */
export const useGrading = (submissionId) => {
    const { addToast } = useToast();
    
    const [grade, setGrade] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    
    // Form State
    const [formData, setFormData] = useState({
        score: '',
        feedback: ''
    });

    const fetchGrade = useCallback(async () => {
        if (!submissionId) return;
        
        try {
            setLoading(true);
            const response = await getGradeBySubmissionId(submissionId);
            const data = response?.data;
            
            if (data) {
                setGrade(data);
                setFormData({
                    score: data.score,
                    feedback: data.feedback || ''
                });
            } else {
                setGrade(null);
                setFormData({ score: '', feedback: '' });
            }
        } catch (error) {
            // 404 is expected if not graded yet
            setGrade(null);
        } finally {
            setLoading(false);
        }
    }, [submissionId]);

    useEffect(() => {
        fetchGrade();
    }, [fetchGrade]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);

        try {
            const payload = {
                score: Number(formData.score),
                feedback: formData.feedback
            };

            let response;
            if (grade) {
                response = await updateGrade(submissionId, payload);
            } else {
                response = await submitGrade(submissionId, payload);
            }

            const updatedGrade = response?.data;
            if (updatedGrade) {
                setGrade(updatedGrade);
                addToast('Grade saved successfully', 'success');
                setIsEditing(false);
                return updatedGrade; // Return for external use if needed
            }
        } catch (error) {
            // console.error('Grading failed', error);
            addToast(error.message || 'Failed to save grade', 'error');
            throw error;
        } finally {
            setSaving(false);
        }
    };

    const toggleEdit = (value) => {
        setIsEditing(value);
        // Reset form data if cancelling edit
        if (value === false && grade) {
            setFormData({
                score: grade.score,
                feedback: grade.feedback || ''
            });
        }
    };

    return {
        grade,
        loading,
        saving,
        isEditing,
        formData,
        handlers: {
            onChange: handleChange,
            onSave: handleSave,
            setEditing: toggleEdit
        }
    };
};
