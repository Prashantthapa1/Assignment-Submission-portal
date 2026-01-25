'use client';

import Link from 'next/link';
import { ROUTES } from '@/lib/utils/constants';
import { useAssignmentList } from '@/hooks/useAssignmentList';
import AssignmentFilters from '@/components/assignments/AssignmentFilters';
import AssignmentGrid from '@/components/assignments/AssignmentGrid';
import TeacherDashboardStats from '@/components/assignments/TeacherDashboardStats';

export default function AssignmentsPage() {
    const { 
        assignments, 
        stats, 
        loading, 
        pagination, 
        filters, 
        updateFilter, 
        clearFilters,
        changePage,
        isTeacher,
        isStudent,
        isAdmin,
        isAuthenticated
    } = useAssignmentList();

    if (!isAuthenticated) return null;

    return (
        <div className="container mx-auto px-4">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900">
                    {isAdmin ? 'All Assignments' : 'Assignments'}
                </h1>
                {isTeacher && (
                    <Link 
                        href={ROUTES.CREATE_ASSIGNMENT || '/assignments/create'}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded inline-flex items-center"
                    >
                        <span className="mr-2">➕</span>
                        Create Assignment
                    </Link>
                )}
            </div>

            {isTeacher && <TeacherDashboardStats stats={stats} />}

            <AssignmentFilters 
                filters={filters} 
                onFilterChange={updateFilter} 
                onClearFilters={clearFilters}
                isStudent={isStudent} 
            />

            {loading ? (
                <div className="flex justify-center items-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            ) : (
                <>
                <AssignmentGrid 
                    assignments={assignments} 
                    isStudent={isStudent} 
                    isTeacher={isTeacher}
                    createLink={ROUTES.CREATE_ASSIGNMENT || '/assignments/create'}
                />
                
                {pagination && pagination.totalPages > 1 && (
                    <div className="flex justify-center mt-8 gap-2">
                        <button
                            onClick={() => changePage(pagination.currentPage - 1)}
                            disabled={pagination.currentPage <= 1}
                            className="px-4 py-2 border rounded-md disabled:opacity-50 hover:bg-gray-50 text-gray-700 bg-white"
                        >
                            Previous
                        </button>
                        <span className="px-4 py-2 text-gray-700 flex items-center">
                            Page {pagination.currentPage} of {pagination.totalPages}
                        </span>
                        <button
                            onClick={() => changePage(pagination.currentPage + 1)}
                            disabled={pagination.currentPage >= pagination.totalPages}
                            className="px-4 py-2 border rounded-md disabled:opacity-50 hover:bg-gray-50 text-gray-700 bg-white"
                        >
                            Next
                        </button>
                    </div>
                )}
                </>
            )}
        </div>
    );
}

