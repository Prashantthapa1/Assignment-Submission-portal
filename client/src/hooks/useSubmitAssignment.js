import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { useToast } from './useToast';
import { getAttemptInfo, submitAssignment } from '../lib/api/assignments';
import { downloadSubmissionFile as apiDownloadSubmissionFile } from '../lib/api/submissions';

/**
 * useSubmitAssignment Hook
 * Manages the state and logic for student assignment submissions.
 */
export const useSubmitAssignment = (assignmentId) => {
    const { user } = useAuth();
    const { addToast } = useToast();

    const [attemptInfo, setAttemptInfo] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [isFormOpen, setIsFormOpen] = useState(false);
    
    // Form State
    const [submissionFile, setSubmissionFile] = useState(null);
    const [submissionContent, setSubmissionContent] = useState('');

    const fetchAttemptInfo = useCallback(async () => {
        if (!assignmentId || user?.role !== 'student') return;

        try {
            const res = await getAttemptInfo(assignmentId);
            if (res?.data?.data?.attempt_info) {
                setAttemptInfo(res.data.data.attempt_info);
            } else if (res?.data?.attempt_info) {
                setAttemptInfo(res.data.attempt_info);
            }
        } catch (error) {
            console.error("Failed to fetch attempt info", error);
        }
    }, [assignmentId, user]);

    // Initial fetch
    useEffect(() => {
        fetchAttemptInfo();
    }, [fetchAttemptInfo]);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setSubmissionFile(e.target.files[0]);
        }
    };

    const handleContentChange = (e) => {
        setSubmissionContent(e.target.value);
    };

    const toggleForm = (isOpen) => {
        setIsFormOpen(isOpen);
        if (!isOpen) {
            setSubmissionFile(null);
            setSubmissionContent('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!submissionFile) {
            addToast('Please select a file to submit', 'error');
            return;
        }
        
        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('file', submissionFile);
            if (submissionContent) {
                formData.append('content', submissionContent);
            }
            
            await submitAssignment(assignmentId, formData);
            addToast('Assignment submitted successfully', 'success');
            
            // Refresh info and close form
            await fetchAttemptInfo();
            toggleForm(false);
            
        } catch (error) {
            // console.error(error);
            addToast(error?.response?.data?.message || 'Failed to submit assignment', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const downloadFile = async (submissionId, fileName) => {
        try {
             const blob = await apiDownloadSubmissionFile(submissionId);

             const url = window.URL.createObjectURL(new Blob([blob], { type: blob.type }));
             const link = document.createElement('a');
             link.href = url;
             link.setAttribute('download', fileName || 'submission.file'); 
             document.body.appendChild(link);
             link.click();
             link.parentNode.removeChild(link);
             window.URL.revokeObjectURL(url);
        } catch (error) {
            // console.error(error);
            addToast('Failed to download submission', 'error');
        }
    };

    return {
        attemptInfo,
        submitting,
        isFormOpen,
        submissionFile,
        submissionContent,
        handlers: {
            onFileChange: handleFileChange,
            onContentChange: handleContentChange,
            onToggleForm: toggleForm,
            onSubmit: handleSubmit,
            onDownload: downloadFile
        }
    };
};
