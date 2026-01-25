import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { 
    getAssignment, updateAssignment, deleteAssignment, 
    publishAssignment, closeAssignment, reopenAssignment,
    downloadAssignmentFile, uploadAssignmentFile, removeAssignmentFile,
    publishGrades 
} from '@/lib/api/assignments';
import { useToast } from '@/hooks/useToast';

export function useAssignmentDetails(id) {
    const router = useRouter();
    const { addToast } = useToast();
    
    const [assignment, setAssignment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    
    const fetchAssignment = useCallback(async () => {
        try {
            setLoading(true);
            const response = await getAssignment(id);
            if (response?.data?.assignment) {
                setAssignment(response.data.assignment);
            } else {
                throw new Error('Assignment not found');
            }
        } catch (error) {
            // console.error('Failed to fetch assignment:', error);
            addToast('Failed to load assignment details', 'error');
            router.push('/assignments');
        } finally {
            setLoading(false);
        }
    }, [id, addToast, router]);

    useEffect(() => {
        if (id) {
            fetchAssignment();
        }
    }, [id, fetchAssignment]);

    const handleStatusChange = async (action) => {
        try {
            let result;
            if (action === 'publish') result = await publishAssignment(id);
            else if (action === 'close') result = await closeAssignment(id);
            else if (action === 'reopen') result = await reopenAssignment(id);
            
            if (result?.data?.assignment) {
                setAssignment(result.data.assignment);
                addToast(`Assignment ${action}ed successfully`, 'success');
            }
        } catch (error) {
            addToast( error?.data?.message || `Failed to ${action} assignment`, 'error');
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Are you sure you want to delete this assignment?')) return;
        try {
            await deleteAssignment(id);
            addToast('Assignment deleted successfully', 'success');
            router.push('/assignments');
        } catch (error) {
            addToast('Failed to delete assignment', 'error');
        }
    };

    const handleUpdate = async (formData, file) => {
        setSaving(true);
        try {
            const textData = {
                title: formData.title,
                description: formData.description,
                due_date: new Date(formData.dueDate).toISOString(),
                max_score: Number(formData.maxScore)
            };

            let response = await updateAssignment(id, textData);
            let updatedAssignment = response?.data?.assignment;

            if (file) {
                const fileData = new FormData();
                fileData.append('file', file);
                await uploadAssignmentFile(id, fileData);
                const freshResponse = await getAssignment(id);
                updatedAssignment = freshResponse?.data?.assignment;
            }

            if (updatedAssignment) {
                setAssignment(updatedAssignment);
                addToast('Assignment updated successfully', 'success');
                return true; // Success signal
            }
        } catch (error) {
            addToast(error.message || 'Failed to update assignment', 'error');
            return false;
        } finally {
            setSaving(false);
        }
    };

    const handleFileActions = {
        download: async () => {
            try {
                const blob = await downloadAssignmentFile(id);
                const url = window.URL.createObjectURL(new Blob([blob], { type: blob.type }));
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', assignment.file_name || `assignment-${id}.pdf`);
                document.body.appendChild(link);
                link.click();
                link.parentNode.removeChild(link);
                window.URL.revokeObjectURL(url);
            } catch (error) {
                // console.error('Download failed', error);
                addToast('Failed to download file', 'error');
            }
        },
        remove: async () => {
            if (!window.confirm('Are you sure you want to remove the attached file?')) return;
            try {
                await removeAssignmentFile(id);
                const fresh = await getAssignment(id);
                if (fresh?.data?.assignment) {
                    setAssignment(fresh.data.assignment);
                    addToast('File removed successfully', 'success');
                }
            } catch (error) {
                addToast('Failed to remove file', 'error');
            }
        },
        uploadDirect: async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            try {
                const fd = new FormData();
                fd.append('file', file);
                await uploadAssignmentFile(id, fd);
                const fresh = await getAssignment(id);
                if (fresh?.data?.assignment) {
                    setAssignment(fresh.data.assignment);
                    addToast('File uploaded successfully', 'success');
                }
            } catch (error) {
                addToast('Failed to upload file', 'error');
            }
        }
    };

    const handlePublishGrades = async () => {
        if (!window.confirm('Are you sure you want to publish grades? This will make grades visible to students.')) return;
        try {
            await publishGrades(id);
            setAssignment(prev => ({ ...prev, grades_published: true }));
            addToast('Grades published successfully', 'success');
        } catch (error) {
            addToast(error?.response?.data?.message || 'Failed to publish grades', 'error');
        }
    };

    return {
        assignment,
        loading,
        saving,
        fetchAssignment,
        statusActions: {
            changeStatus: handleStatusChange,
            delete: handleDelete,
            publishGrades: handlePublishGrades
        },
        updateAssignment: handleUpdate,
        fileActions: handleFileActions
    };
}
