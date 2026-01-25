'use client';

/**
 * Students Page (Controller)
 * Displays student list with filtering and pagination
 */

import { useAuth } from '../../hooks/useAuth';
import { useStudentList } from '../../hooks/useStudentList';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import Loading from '../../components/common/Loading';
import StudentFilters from '../../components/students/StudentFilters';
import StudentListTable from '../../components/students/StudentListTable';
import { USER_ROLES } from '../../lib/utils/constants';

function StudentsContent() {
  const { 
    students, 
    loading, 
    searchLoading, 
    pagination, 
    filters, 
    handleFilterChange, 
    handlePageChange, 
    handleSearch 
  } = useStudentList();

  // Show only initial loading, not search loading (handled by table opacity or indicator)
  if (loading && students.length === 0) {
     return <Loading />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Students</h1>
          <p className="text-gray-600 mt-1">Manage and view all registered students</p>
        </div>
      </div>

      <StudentFilters 
        filters={filters} 
        onFilterChange={handleFilterChange} 
        onSearch={handleSearch} 
        loading={searchLoading} 
      />

      <StudentListTable 
        students={students} 
        pagination={pagination} 
        onPageChange={handlePageChange} 
        loading={searchLoading && students.length === 0} // Only show table loading if no data to show
      />
    </div>
  );
}

export default function StudentsPage() {
  return (
    <ProtectedRoute allowedRoles={[USER_ROLES.TEACHER, USER_ROLES.ADMIN]}>
      <StudentsContent />
    </ProtectedRoute>
  );
}