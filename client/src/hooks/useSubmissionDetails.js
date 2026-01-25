import { useState, useEffect, useCallback } from 'react';
import { getSubmissionById, downloadSubmissionFile } from '../lib/api/submissions';
import { useToast } from './useToast';

/**
 * useSubmissionDetails Hook
 * Manages fetching submission details and file operations.
 */
export const useSubmissionDetails = (submissionId) => {
    const { addToast } = useToast();
    
    const [submission, setSubmission] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchSubmission = useCallback(async () => {
         if (!submissionId) return;

         try {
             setLoading(true);
             setError(null);
             const response = await getSubmissionById(submissionId);
             const data = response?.data?.submission;
             
             if (data) {
                 setSubmission(data); 
             } else {
                 throw new Error('Submission data missing');
             }
         } catch (err) {
            //  console.error(err);
             setError(err.message);
             addToast('Failed to load submission', 'error');
         } finally {
             setLoading(false);
         }
    }, [submissionId, addToast]);

    useEffect(() => {
        fetchSubmission();
    }, [fetchSubmission]);

    const handleDownload = async () => {
        if (!submission) return;
        
        try {
            const blob = await downloadSubmissionFile(submissionId);
            const url = window.URL.createObjectURL(new Blob([blob], { type: blob.type }));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', submission.file_name || `submission-${submissionId}`); 
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (err) {
            // console.error('Download failed', err);
            addToast('Failed to download file', 'error');
        }
    };

    return {
        submission,
        loading,
        error,
        handlers: {
            onDownload: handleDownload
        }
    };
};
