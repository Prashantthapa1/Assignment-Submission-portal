import React from 'react';
import Link from 'next/link';
import { formatDate } from '../../lib/utils/helpers';

const StudentGradesTable = ({ grades }) => {
    const getStatusColor = (score, max) => {
        if (score === null || score === undefined) return 'text-gray-500';
        const percentage = (score / max) * 100;
        if (percentage >= 80) return 'text-green-600 font-medium';
        if (percentage >= 50) return 'text-yellow-600 font-medium';
        return 'text-red-500 font-medium';
    };

    if (grades.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
                No assignment data available for this student.
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Assignment History</h3>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Assignment
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Submitted Date
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Grade
                            </th>
                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {grades.map((item, index) => (
                            <tr key={`${item.assignment_id}-${index}`} className="hover:bg-gray-50">
                                <td className="px-6 py-4">
                                    <div className="text-sm font-medium text-gray-900">{item.title}</div>
                                    <div className="text-xs text-gray-500">Due: {formatDate(item.due_date)}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    {item.submission_id ? (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                            Submitted
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                            Missing
                                        </span>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {item.submitted_at ? formatDate(item.submitted_at) : '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    {item.score !== null ? (
                                        <span className={getStatusColor(item.score, 100)}>
                                            {item.score} / 100
                                        </span>
                                    ) : (
                                        <span className="text-gray-400 italic">Not graded</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    {item.submission_id ? (
                                        <Link 
                                            href={`/assignments/${item.assignment_id}/submissions/${item.submission_id}`}
                                            className="text-blue-600 hover:text-blue-900 bg-blue-50 px-3 py-1 rounded hover:bg-blue-100 transition-colors"
                                        >
                                            View Submission
                                        </Link>
                                    ) : (
                                        <span className="text-gray-400 cursor-not-allowed">
                                            No Submission
                                        </span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default StudentGradesTable;
