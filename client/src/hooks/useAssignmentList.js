import { useState, useCallback, useEffect } from 'react';
import { getAssignments, getTeacherStats } from '@/lib/api/assignments';
import { USER_ROLES } from '@/lib/utils/constants';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';

export function useAssignmentList(initialFilters = { limit: 9 }) {
    const { user, isAuthenticated } = useAuth();
    const { addToast } = useToast();

    const [assignments, setAssignments] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState(null);
    const [filters, setFilters] = useState({
        search: '',
        status: '',
        is_overdue: false,
        due_after: '',
        due_before: '',
        sort_by: 'created_at',
        sort_order: 'DESC',
        page: 1,
        ...initialFilters
    });

    const fetchStats = useCallback(async () => {
        try {
            const response = await getTeacherStats();
            if (response.success && response.data) {
                setStats(response.data.stats);
            }
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        }
    }, []);

    const fetchAssignments = useCallback(async () => {
        try {
            setLoading(true);
            const params = { ...filters };
            
            // Clean up empty params
            Object.keys(params).forEach(key => {
                if (params[key] === '' || params[key] === null || params[key] === undefined) {
                    delete params[key];
                }
            });

            // Format dates for API
            if (params.due_after) params.due_after = new Date(params.due_after).toISOString();
            if (params.due_before) params.due_before = new Date(params.due_before).toISOString();

            const response = await getAssignments(params);
            if (response.data && response.success) {
                setAssignments(response.data.assignments);
                setPagination(response.data.pagination);
            }
        } catch (error) {
            // console.error('Failed to fetch assignments:', error);
            addToast('Failed to load assignments', 'error');
        } finally {
            setLoading(false);
        }
    }, [filters, addToast]);

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(() => {
            if (isAuthenticated) fetchAssignments();
        }, 500);
        return () => clearTimeout(timer);
    }, [filters, isAuthenticated, fetchAssignments]);

    // Fetch Stats for Teacher
    useEffect(() => {
        if (isAuthenticated && user?.role === USER_ROLES.TEACHER) {
            fetchStats();
        }
    }, [isAuthenticated, user, fetchStats]);

    const updateFilter = (name, value) => {
        setFilters(prev => ({
            ...prev,
            [name]: value,
            page: 1 // Reset to page 1 on filter change
        }));
    };

    const clearFilters = () => {
        setFilters({
            search: '',
            status: '',
            is_overdue: false,
            due_after: '',
            due_before: '',
            sort_by: 'created_at',
            sort_order: 'DESC',
            page: 1,
            limit: initialFilters.limit || 9
        });
    };

    const changePage = (newPage) => {
        setFilters(prev => ({ ...prev, page: newPage }));
    };

    return {
        assignments,
        stats,
        loading,
        pagination,
        filters,
        updateFilter,
        clearFilters,
        changePage,
        isTeacher: user?.role === USER_ROLES.TEACHER,
        isStudent: user?.role === USER_ROLES.STUDENT,
        isAdmin: user?.role === USER_ROLES.ADMIN,
        isAuthenticated
    };
}
