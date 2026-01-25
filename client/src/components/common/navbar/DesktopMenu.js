import React from 'react';
import Link from 'next/link';
import { ROUTES, USER_ROLES, ROLE_LABELS } from '@/lib/utils/constants';

const DesktopMenu = ({ isAuthenticated, user, handleLogout, isActive }) => {
    return (
        <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
                <>
                    {/* Dashboard Link */}
                    <Link
                        href={ROUTES.DASHBOARD}
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                            isActive(ROUTES.DASHBOARD)
                                ? 'bg-blue-100 text-blue-700'
                                : 'text-gray-700 hover:bg-gray-100'
                        }`}
                    >
                        Dashboard
                    </Link>

                    {/* Role-based User Management Links */}
                    {user?.role === USER_ROLES.ADMIN && (
                        <Link
                            href={ROUTES.USERS}
                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                isActive(ROUTES.USERS)
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'text-gray-700 hover:bg-gray-100'
                            }`}
                        >
                            Users
                        </Link>
                    )}

                    {user?.role === USER_ROLES.TEACHER && (
                        <Link
                            href={ROUTES.STUDENTS}
                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                isActive(ROUTES.STUDENTS)
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'text-gray-700 hover:bg-gray-100'
                            }`}
                        >
                            Students
                        </Link>
                    )}

                    {(user?.role === USER_ROLES.TEACHER || user?.role === USER_ROLES.ADMIN || user?.role === USER_ROLES.STUDENT) && (
                        <Link
                            href={ROUTES.ASSIGNMENTS}
                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                isActive(ROUTES.ASSIGNMENTS) || isActive(ROUTES.CREATE_ASSIGNMENT)
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'text-gray-700 hover:bg-gray-100'
                            }`}
                        >
                            Assignments
                        </Link>
                    )}

                    {user?.role === USER_ROLES.STUDENT && (
                        <Link
                            href="/grades/my"
                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                isActive('/grades/my')
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'text-gray-700 hover:bg-gray-100'
                            }`}
                        >
                            My Grades
                        </Link>
                    )}

                    {/* Profile Link */}
                    <Link
                        href={ROUTES.PROFILE}
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                            isActive(ROUTES.PROFILE)
                                ? 'bg-blue-100 text-blue-700'
                                : 'text-gray-700 hover:bg-gray-100'
                        }`}
                    >
                        Profile
                    </Link>

                    {/* User Info */}
                    <div className="flex items-center space-x-3 pl-3 border-l border-gray-300">
                        <div className="text-right">
                            <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                            <p className="text-xs text-gray-500">
                                {ROLE_LABELS[user?.role] || user?.role}
                            </p>
                        </div>

                        {/* Logout Button */}
                        <button
                            onClick={handleLogout}
                            className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                        >
                            Logout
                        </button>
                    </div>
                </>
            ) : (
                <>
                    {/* Login Link */}
                    <Link
                        href={ROUTES.LOGIN}
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                            isActive(ROUTES.LOGIN)
                                ? 'bg-blue-100 text-blue-700'
                                : 'text-gray-700 hover:bg-gray-100'
                        }`}
                    >
                        Login
                    </Link>

                    {/* Register Link */}
                    <Link
                        href={ROUTES.REGISTER}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                        Register
                    </Link>
                </>
            )}
        </div>
    );
};

export default DesktopMenu;
