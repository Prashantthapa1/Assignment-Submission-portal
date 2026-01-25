import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createAssignment } from '../lib/api/assignments';
import { ROUTES } from '../lib/utils/constants';
import { useToast } from './useToast';

/**
 * Custom hook to handle Create Assignment logic
 */
export const useCreateAssignment = () => {
    const router = useRouter();
    const { addToast } = useToast();
    const [loading, setLoading] = useState(false);
    
    // Initial State
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        max_score: 100,
        due_date: '',
        grace_period_days: 0,
        file: null,
    });

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'file') {
            setFormData(prev => ({ ...prev, file: files[0] }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data = new FormData();
            data.append('title', formData.title);
            data.append('description', formData.description);
            data.append('max_score', formData.max_score);
            data.append('due_date', new Date(formData.due_date).toISOString());
            data.append('grace_period_days', formData.grace_period_days);
            
            if (formData.file) {
                data.append('file', formData.file);
            }

            await createAssignment(data);
            addToast('Assignment created successfully!', 'success');
            router.push(ROUTES.ASSIGNMENTS || '/assignments'); 
        } catch (error) {
            addToast(error.message || 'Failed to create assignment', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        router.back();
    };

    return {
        formData,
        loading,
        handleChange,
        handleSubmit,
        handleCancel
    };
};
