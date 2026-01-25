import { useState, useEffect, useCallback } from 'react';
import userAPI from '../lib/api/users';
import { useToast } from './useToast';

export function useUserList() {
    const toast = useToast();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState('');
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
    });
    const [filters, setFilters] = useState({
        search: '',
        role: '',
        sortBy: 'created_at',
        sortOrder: 'DESC',
    });
    
    // Edit State
    const [editingUser, setEditingUser] = useState(null);
    const [editForm, setEditForm] = useState({ name: '', email: '', role: '' });
    const [editLoading, setEditLoading] = useState(false);
    
    // Delete State
    const [deleteConfirm, setDeleteConfirm] = useState({
        isOpen: false,
        user: null,
    });
    const [deleteLoading, setDeleteLoading] = useState(false);

    const fetchUsers = useCallback(async () => {
        try {
            setLoading(true);
            setActionLoading(true);
            const params = {
                page: pagination.page,
                limit: pagination.limit,
                sortBy: filters.sortBy,
                sortOrder: filters.sortOrder,
                ...(filters.search && { search: filters.search }),
                ...(filters.role && { role: filters.role }),
            };
            
            const response = await userAPI.getUsers(params);
            
            if (response.success && response.data) {
                setUsers(response.data.data || []);
                setPagination(prev => ({
                    ...prev,
                    total: response.data.pagination?.total || 0,
                    totalPages: response.data.pagination?.totalPages || 0,
                }));
            }
        } catch (err) {
            setError(err.message || 'Failed to fetch users');
            toast.error('Failed to fetch users');
        } finally {
            setLoading(false);
            setActionLoading(false);
        }
    }, [pagination.page, pagination.limit, filters, toast]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleSearch = () => {
        setPagination(prev => ({ ...prev, page: 1 }));
        // fetchUsers is triggered by effect when filters change (if we want explicit search button, we might need to separate appliedFilters vs formFilters, but the original code triggered on effect. 
        // Wait, original code had explicit handleSearch calling fetchUsers, but ALSO effect on filters.role. 
        // Usually better to just update filters and let effect run. But for search text, we usually wait for enter/click.
        // I will keep the fetchUsers call in the effect, but handleSearch will just ensure effect runs or force re-fetch if needed.
        // Actually, in the original code, handleSearch calls fetchUsers. And effect also calls fetchUsers.
        // If I depend on filters object in effect, I don't need manual fetchUsers call in handleSearch if handleSearch updates filters or triggers a flag.
        // Let's stick to the pattern: update filters -> effect triggers fetch.
        // But for text search, we often want to debounce or wait for button.
        // For now, I'll export fetchUsers so the component can call it if needed, or I can rely on dependencies.
        // The original code:
        // useEffect(..., [pagination.page, filters.role, ...]) -> NO filters.search in dependency.
        // handleSearch -> setPage(1), fetchUsers().
        // So search text is NOT in valid dependency of effect for automatic refetch.
        // This is a common pattern to avoid fetching on every keystroke.
        
        fetchUsers();
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        if (key !== 'search') {
            setPagination(prev => ({ ...prev, page: 1 }));
        }
    };

    const handlePageChange = (newPage) => {
        setPagination(prev => ({ ...prev, page: newPage }));
    };

    // Edit Handlers
    const handleEditClick = (userItem) => {
        setEditingUser(userItem);
        setEditForm({
            name: userItem.name,
            email: userItem.email,
            role: userItem.role
        });
    };

    const handleEditChange = (field, value) => {
        setEditForm(prev => ({ ...prev, [field]: value }));
    };

    const handleCancelEdit = () => {
        setEditingUser(null);
        setEditForm({ name: '', email: '', role: '' });
        setError('');
    };

    const handleUpdateUser = async () => {
        if (!editingUser) return;
        
        setEditLoading(true);
        setError('');
        
        try {
            const response = await userAPI.updateUser(editingUser.id, editForm);
            
            if (response.success) {
                setUsers(prev => prev.map(u => 
                    u.id === editingUser.id ? { ...u, ...editForm } : u
                ));
                setEditingUser(null);
                setEditForm({ name: '', email: '', role: '' });
                toast.success('User updated successfully!');
            } else {
                setError(response.message || 'Failed to update user');
                toast.error(response.message || 'Failed to update user');
            }
        } catch (err) {
            const errorMsg = err.message || err.response?.data?.message || 'An error occurred while updating user';
            setError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setEditLoading(false);
        }
    };

    // Delete Handlers
    const handleDeleteClick = (userItem) => {
        setDeleteConfirm({ isOpen: true, user: userItem });
    };

    const handleDeleteCancel = () => {
        setDeleteConfirm({ isOpen: false, user: null });
    };

    const handleDeleteConfirm = async () => {
        if (!deleteConfirm.user) return;
    
        setDeleteLoading(true);
        
        try {
            const response = await userAPI.deleteUser(deleteConfirm.user.id);
            
            if (response.success) {
                setUsers(prev => prev.filter(u => u.id !== deleteConfirm.user.id));
                toast.success('User deleted successfully!');
                setPagination(prev => ({ ...prev, total: prev.total - 1 }));
            } else {
                toast.error(response.message || 'Failed to delete user');
            }
        } catch (err) {
            const errorMsg = err.message || 'An error occurred while deleting user';
            toast.error(errorMsg);
        } finally {
            setDeleteLoading(false);
            setDeleteConfirm({ isOpen: false, user: null });
        }
    };

    return {
        users,
        loading,
        actionLoading,
        error,
        pagination,
        filters,
        editingUser,
        editForm,
        editLoading,
        deleteConfirm,
        deleteLoading,
        handleSearch,
        handleFilterChange,
        handlePageChange,
        handleEditClick,
        handleEditChange,
        handleCancelEdit,
        handleUpdateUser,
        handleDeleteClick,
        handleDeleteCancel,
        handleDeleteConfirm
    };
}
