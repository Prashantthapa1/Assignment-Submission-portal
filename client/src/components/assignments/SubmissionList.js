'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getAssignmentSubmissions } from '@/lib/api/assignments';
import { deleteSubmission } from '@/lib/api/submissions';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import { useToast } from '@/hooks/useToast';

export default function SubmissionList({ assignmentId }) {
    const router = useRouter();
    const { addToast } = useToast();
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0
    });

    const [filters, setFilters] = useState({
        search: '',
        status: '',
        is_final: false,
        sort_by: 'submitted_at',
        sort_order: 'DESC'
    });

    // Debounce search
    const [debouncedSearch, setDebouncedSearch] = useState('');
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(filters.search);
        }, 500);
        return () => clearTimeout(timer);
    }, [filters.search]);

    const fetchSubmissions = useCallback(async () => {
        try {
            setLoading(true);
            const queryParams = {
                page: pagination.page,
                limit: pagination.limit,
                search: debouncedSearch,
                status: filters.status || undefined,
                is_final: filters.is_final || undefined,
                sort_by: filters.sort_by,
                sort_order: filters.sort_order
            };

            const response = await getAssignmentSubmissions(assignmentId, queryParams);
            
            // response is the API response body (unwrapped by interceptor)
            // response.data contains the payload { submissions: ... }
            const payload = response?.data?.submissions;

            if (payload) {
                setSubmissions(payload.data || []);
                if (payload.pagination) {
                    setPagination(prev => ({
                        ...prev,
                        ...payload.pagination
                    }));
                }
            }
        } catch (error) {
            addToast('Failed to load submissions', 'error');
        } finally {
            setLoading(false);
        }
    }, [assignmentId, pagination.page, pagination.limit, debouncedSearch, filters.status, filters.is_final, filters.sort_by, filters.sort_order, addToast]);

    useEffect(() => {
        fetchSubmissions();
    }, [fetchSubmissions]);

    // Reset page when filters change
    useEffect(() => {
        setPagination(prev => ({ ...prev, page: 1 }));
    }, [debouncedSearch, filters.status, filters.is_final, filters.sort_by, filters.sort_order]);

    const handlePageChange = (newPage) => {
        setPagination(prev => ({ ...prev, page: newPage }));
    };

    const handleDelete = async (submissionId) => {
        if (!window.confirm('Are you sure you want to delete this submission? This action cannot be undone.')) {
            return;
        }

        try {
            await deleteSubmission(submissionId);
            addToast('Submission deleted successfully', 'success');
            // Refresh list
            fetchSubmissions();
        } catch (error) {
            addToast(error.message || 'Failed to delete submission', 'error');
        }
    };

    const getStatusBadge = (status, isLate) => {
        let classes = 'bg-gray-100 text-gray-800';
        if (status === 'graded') classes = 'bg-green-100 text-green-800';
        else if (status === 'submitted') classes = 'bg-blue-100 text-blue-800';
        
        return (
            <div className="flex gap-1">
                <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${classes}`}>
                    {status}
                </span>
                {isLate && (
                    <span className="px-2 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                        Late
                    </span>
                )}
            </div>
        );
    };

    return (
        <div className="mt-8 border-t pt-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Submissions</h2>
            
            {/* Filters */}
            <div className="mb-6 bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-900 mb-1">Search</label>
                        <Input
                            placeholder="Search student name or email..."
                            value={filters.search}
                            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                            className="bg-white border-gray-400 text-gray-900"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">Status</label>
                        <select
                            className="w-full h-10 px-3 text-gray-900 bg-white border border-gray-400 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                            value={filters.status}
                            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                        >
                            <option value="">All Statuses</option>
                            <option value="submitted">Submitted</option>
                            <option value="late">Late</option>
                            <option value="graded">Graded</option>
                        </select>
                    </div>
                    <div className="flex items-end h-10 pb-2">
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={filters.is_final}
                                onChange={(e) => setFilters(prev => ({ ...prev, is_final: e.target.checked }))}
                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-400"
                            />
                            <span className="text-gray-900 font-medium select-none">Final Submissions Only</span>
                        </label>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                     <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">Sort By</label>
                        <select
                            className="w-full h-10 px-3 text-gray-900 bg-white border border-gray-400 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                            value={filters.sort_by}
                            onChange={(e) => setFilters(prev => ({ ...prev, sort_by: e.target.value }))}
                        >
                            <option value="submitted_at">Submitted Date</option>
                            <option value="created_at">Created Date</option>
                            <option value="status">Status</option>
                            <option value="attempt_number">Attempt #</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">Order</label>
                        <select
                            className="w-full h-10 px-3 text-gray-900 bg-white border border-gray-400 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                            value={filters.sort_order}
                            onChange={(e) => setFilters(prev => ({ ...prev, sort_order: e.target.value }))}
                        >
                            <option value="DESC">Newest First</option>
                            <option value="ASC">Oldest First</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                                    Student
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                                    Attempt
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                                    Submitted At
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                                    Final
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-900 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                                        Loading...
                                    </td>
                                </tr>
                            ) : submissions.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                                        No submissions found matching criteria.
                                    </td>
                                </tr>
                            ) : (
                                submissions.map((submission) => (
                                    <tr key={submission.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{submission.student_name}</div>
                                            <div className="text-sm text-gray-500">{submission.student_email || 'No Email'}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {getStatusBadge(submission.status, submission.is_late)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            #{submission.attempt_number}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(submission.submitted_at).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {submission.is_final ? (
                                                <span className="text-blue-600 font-semibold text-xs border border-blue-200 bg-blue-50 px-2 py-1 rounded">FINAL</span>
                                            ) : (
                                                <span className="text-gray-400 text-xs">Draft</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                           <Button 
                                                size="sm" 
                                                variant="outline"
                                                onClick={() => router.push(`/assignments/${assignmentId}/submissions/${submission.id}`)}
                                            >
                                                View
                                            </Button>
                                            {!submission.is_final && (
                                                <Button 
                                                    size="sm" 
                                                    variant="danger"
                                                    onClick={() => handleDelete(submission.id)}
                                                >
                                                    Delete
                                                </Button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {!loading && pagination.totalPages > 1 && (
                    <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                            <div>
                                <p className="text-sm text-gray-700">
                                    Showing <span className="font-medium">{(pagination.page - 1) * pagination.limit + 1}</span> to <span className="font-medium">{Math.min(pagination.page * pagination.limit, pagination.total)}</span> of <span className="font-medium">{pagination.total}</span> results
                                </p>
                            </div>
                            <div>
                                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                    <button
                                        onClick={() => handlePageChange(pagination.page - 1)}
                                        disabled={!pagination.hasPrev}
                                        className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${!pagination.hasPrev ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'}`}
                                    >
                                        Previous
                                    </button>
                                    <button
                                        onClick={() => handlePageChange(pagination.page + 1)}
                                        disabled={!pagination.hasNext}
                                        className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${!pagination.hasNext ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'}`}
                                    >
                                        Next
                                    </button>
                                </nav>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
