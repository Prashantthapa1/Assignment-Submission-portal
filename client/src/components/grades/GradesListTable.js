import React from 'react';
import { useRouter } from 'next/navigation';

const GradesListTable = ({ grades }) => {
    const router = useRouter();

    if (grades.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
                <p className="text-gray-500 text-lg">You haven't received any grades yet.</p>
                <button 
                    onClick={() => router.push('/assignments')}
                    className="mt-4 text-blue-600 hover:text-blue-800 font-medium"
                >
                    Browse Assignments &rarr;
                </button>
            </div>
        );
    }

    const getStatusRole = (status, score) => {
        if (score !== null) return { label: 'Graded', class: 'bg-green-100 text-green-800' };
        if (status === 'submitted') return { label: 'Submitted', class: 'bg-blue-100 text-blue-800' };
        if (status === 'late') return { label: 'Late Submission', class: 'bg-yellow-100 text-yellow-800' };
        return { label: 'Not Submitted', class: 'bg-gray-100 text-gray-800' };
    };

    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Assignment
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Submitted On
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Graded On
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Score
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Action
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {grades.map((grade) => {
                            const statusInfo = getStatusRole(grade.submission_status, grade.score);
                            return (
                            <tr key={grade.id || grade.submission_id || grade.assignment_id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">
                                        {grade.assignment_title || grade.title || 'Untitled Assignment'}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {grade.submitted_at ? new Date(grade.submitted_at).toLocaleDateString() : '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {grade.graded_at ? new Date(grade.graded_at).toLocaleDateString() : '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-bold text-gray-900">
                                        {grade.score !== null ? (
                                            <>
                                                {grade.score} <span className="text-gray-400 font-normal">/ {grade.assignment_max_score || 100}</span>
                                            </>
                                        ) : (
                                            <span className="text-gray-400 font-normal">-</span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                     <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusInfo.class}`}>
                                        {statusInfo.label}
                                     </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button 
                                        onClick={() => router.push(`/assignments/${grade.assignment_id}`)}
                                        className="text-blue-600 hover:text-blue-900"
                                    >
                                        View Assignment
                                    </button>
                                </td>
                            </tr>
                        )})}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default GradesListTable;
