'use client';

/**
 * Users Page (Admin Only)
 * Displays all users with management capabilities
 */

import { useAuth } from '../../hooks/useAuth';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import Loading from '../../components/common/Loading';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { USER_ROLES } from '../../lib/utils/constants';

import { useUserList } from '../../hooks/useUserList';
import UserFilters from '../../components/users/UserFilters';
import UsersTable from '../../components/users/UsersTable';
import EditUserModal from '../../components/users/EditUserModal';

function UsersContent() {
  const { user: currentUser } = useAuth();
  
  const {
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
  } = useUserList();

  if (loading && users.length === 0) {
    return <Loading message="Loading users..." />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">User Management</h1>
          <p className="text-gray-600">Manage all users in the system</p>
        </div>

        {/* Filters */}
        <UserFilters 
            filters={filters} 
            onFilterChange={handleFilterChange} 
            onSearch={handleSearch} 
            loading={actionLoading}
        />

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {/* Users Table */}
        <UsersTable 
            users={users} 
            currentUser={currentUser} 
            loading={loading}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
        />

        {/* Pagination - Inline for now as per previous design */}
        {pagination.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} users
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1 || loading}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="px-3 py-1 text-sm font-medium text-gray-700">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages || loading}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit User Modal */}
      <EditUserModal 
        isOpen={!!editingUser}
        onClose={handleCancelEdit}
        onSave={handleUpdateUser}
        editForm={editForm}
        onInputChange={handleEditChange}
        loading={editLoading}
        error={error} // Passing error to modal too if want display inside
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Delete User"
        message={`Are you sure you want to delete "${deleteConfirm.user?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        loading={deleteLoading}
      />
    </div>
  );
}

export default function UsersPage() {
  return (
    <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
      <UsersContent />
    </ProtectedRoute>
  );
}
