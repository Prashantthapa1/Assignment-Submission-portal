import React from 'react';
import Link from 'next/link';
import { USER_ROLES, ROLE_LABELS } from '../../lib/utils/constants';
import { formatDate } from '../../lib/utils/helpers';

const UsersTable = ({ users, currentUser, loading, onEdit, onDelete }) => {
    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
            {loading && users.length > 0 && (
                <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
                    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
            )}
            
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                User
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Role
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Created
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {users.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                                    No users found
                                </td>
                            </tr>
                        ) : (
                            users.map((userItem) => (
                                <tr key={userItem.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div>
                                            <div className="text-sm font-medium text-gray-900">
                                                {userItem.name}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {userItem.email}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            userItem.role === USER_ROLES.ADMIN
                                                ? 'bg-red-100 text-red-800'
                                                : userItem.role === USER_ROLES.TEACHER
                                                ? 'bg-blue-100 text-blue-800'
                                                : 'bg-green-100 text-green-800'
                                        }`}>
                                            {ROLE_LABELS[userItem.role]}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                            Active
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {formatDate(userItem.created_at)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex space-x-2">
                                            {currentUser?.role === 'admin' && (
                                                <button
                                                    onClick={() => onEdit(userItem)}
                                                    className="text-blue-600 hover:text-blue-900"
                                                    title="Edit User"
                                                >
                                                    Edit
                                                </button>
                                            )}
                                            {userItem.role === USER_ROLES.STUDENT && (
                                                <Link
                                                    href={`/students/${userItem.id}`}
                                                    className="text-green-600 hover:text-green-900"
                                                    title="View Grades & History"
                                                >
                                                    View
                                                </Link>
                                            )}
                                            {userItem.role === USER_ROLES.TEACHER && (
                                                <Link
                                                    href={`/teachers/${userItem.id}`}
                                                    className="text-green-600 hover:text-green-900"
                                                    title="View Assignments"
                                                >
                                                    View
                                                </Link>
                                            )}
                                            {currentUser?.role === 'admin' && userItem.id !== currentUser.id && (
                                                <button
                                                    onClick={() => onDelete(userItem)}
                                                    className="text-red-600 hover:text-red-900"
                                                    title="Delete User"
                                                >
                                                    Delete
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UsersTable;
