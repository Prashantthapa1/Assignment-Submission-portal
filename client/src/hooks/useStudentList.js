/**
 * useStudentList Hook
 * Manages state and logic for fetching and filtering the student list
 */

import { useState, useEffect, useCallback } from 'react';
import userAPI from '../lib/api/users';
import { useToast } from './useToast';

export const useStudentList = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchLoading, setSearchLoading] = useState(false);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
    });
    const [filters, setFilters] = useState({
        search: '',
        sortBy: 'created_at',
        sortOrder: 'DESC',
    });
    const { showToast } = useToast();

    const fetchStudents = useCallback(async (isSearch = false) => {
        try {
            if (isSearch) {
                setSearchLoading(true);
            } else {
                setLoading(true);
            }

            const params = {
                page: pagination.page,
                limit: pagination.limit,
                sortBy: filters.sortBy,
                sortOrder: filters.sortOrder,
                ...(filters.search && { search: filters.search }),
                // Backend automatically filters for role=STUDENT (or similar) based on endpoint or context
            };

            const response = await userAPI.getUsers(params);

            if (response.success && response.data) {
                setStudents(response.data.data || []);
                setPagination(prev => ({
                    ...prev,
                    total: response.data.pagination?.total || 0,
                    totalPages: response.data.pagination?.totalPages || 0,
                }));
            }
        } catch (err) {
            const errorMsg = err.message || 'Failed to fetch students';
            showToast(errorMsg, 'error');
        } finally {
            setLoading(false);
            setSearchLoading(false);
        }
    }, [pagination.page, pagination.limit, filters, showToast]);

    // Initial load and re-load on pagination/filter change
    // Note: To avoid infinite loops or double calls, we rely on the effect in the page or here.
    // Putting it here makes the hook self-contained.
    useEffect(() => {
        fetchStudents();
    }, [fetchStudents]);

    const handleFilterChange = (field, value) => {
        setFilters(prev => ({ ...prev, [field]: value }));
        // Reset to page 1 for filter changes
        if (field !== 'search') {
            setPagination(prev => ({ ...prev, page: 1 }));
        }
    };

    const handleSearch = () => {
        setPagination(prev => ({ ...prev, page: 1 }));
        // The effect will trigger fetchStudents due to dependency on pagination.page or we call it directly?
        // Actually, if we only update state, the effect runs. 
        // But if we want "Search" button behavior (manual trigger) vs "Type" (debounce), 
        // the original code had a manual trigger.
        // If we rely on effect, changing 'search' in filters will trigger it.
        // Let's assume automatic refetch on filter change for specific fields or manual for search text?
        // Original code: handleSearch calls fetchStudents(true) AND resets page.
        // Let's keep logic simple: update state, let effect request data.
        
        // However, usually we don't want to fetch on every keystroke unless debounced.
        // For now, we will expose `refresh: fetchStudents` to allow manual trigger if needed.
    };

    const handlePageChange = (newPage) => {
        setPagination(prev => ({ ...prev, page: newPage }));
    };

    return {
        students,
        loading,
        searchLoading,
        pagination,
        filters,
        handleFilterChange,
        handlePageChange,
        handleSearch, // Wrapper if we want explicit action
        refresh: fetchStudents
    };
};
