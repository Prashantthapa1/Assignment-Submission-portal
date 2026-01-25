import React from 'react';
import Link from 'next/link';
import { ROUTES, USER_ROLES, ROLE_LABELS } from '@/lib/utils/constants';

const MobileMenu = ({ isAuthenticated, user, handleLogout, isActive, isMenuOpen, closeMenu }) => {
    if (!isMenuOpen) return null;

    return (
        <div className="md:hidden border-t border-gray-200">
            <div className="px-2 pt-2 pb-3 space-y-1">
                {isAuthenticated ? (
                    <>
                        <div className="px-3 py-2 border-b border-gray-200 mb-2">
                            <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                            <p className="text-xs text-gray-500">
                                {ROLE_LABELS[user?.role] || user?.role}
                            </p>
                        </div>

                        <Link
                            href={ROUTES.DASHBOARD}
                            className={`block px-3 py-2 rounded-md text-base font-medium ${
                                isActive(ROUTES.DASHBOARD)
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'text-gray-700 hover:bg-gray-100'
                            }`}
                            onClick={closeMenu}
                        >
                            Dashboard
                        </Link>

                        {/* Role-based User Management Links */}
                        {user?.role === USER_ROLES.ADMIN && (
                            <Link
                                href={ROUTES.USERS}
                                className={`block px-3 py-2 rounded-md text-base font-medium ${
                                    isActive(ROUTES.USERS)
                                        ? 'bg-blue-100 text-blue-700'
                                        : 'text-gray-700 hover:bg-gray-100'
                                }`}
                                onClick={closeMenu}
                            >
                                Users
                            </Link>
                        )}

                        {user?.role === USER_ROLES.TEACHER && (
                            <Link
                                href={ROUTES.STUDENTS}
                                className={`block px-3 py-2 rounded-md text-base font-medium ${
                                    isActive(ROUTES.STUDENTS)
                                        ? 'bg-blue-100 text-blue-700'
                                        : 'text-gray-700 hover:bg-gray-100'
                                }`}
                                onClick={closeMenu}
                            >
                                Students
                            </Link>
                        )}

                        {(user?.role === USER_ROLES.TEACHER || user?.role === USER_ROLES.ADMIN || user?.role === USER_ROLES.STUDENT) && (
                            <Link
                                href={ROUTES.ASSIGNMENTS}
                                className={`block px-3 py-2 rounded-md text-base font-medium ${
                                    isActive(ROUTES.ASSIGNMENTS)
                                        ? 'bg-blue-100 text-blue-700'
                                        : 'text-gray-700 hover:bg-gray-100'
                                }`}
                                onClick={closeMenu}
                            >
                                Assignments
                            </Link>
                        )}

                        {user?.role === USER_ROLES.STUDENT && (
                            <Link
                                href="/grades/my"
                                className={`block px-3 py-2 rounded-md text-base font-medium ${
                                    isActive('/grades/my')
                                        ? 'bg-blue-100 text-blue-700'
                                        : 'text-gray-700 hover:bg-gray-100'
                                }`}
                                onClick={closeMenu}
                            >
                                My Grades
                            </Link>
                        )}

                        <Link
                            href={ROUTES.PROFILE}
                            className={`block px-3 py-2 rounded-md text-base font-medium ${
                                isActive(ROUTES.PROFILE)
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'text-gray-700 hover:bg-gray-100'
                            }`}
                            onClick={closeMenu}
                        >
                            Profile
                        </Link>

                        <button
                            onClick={() => {
                                handleLogout();
                                closeMenu();
                            }}
                            className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50"
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link
                            href={ROUTES.LOGIN}
                            className={`block px-3 py-2 rounded-md text-base font-medium ${
                                isActive(ROUTES.LOGIN)
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'text-gray-700 hover:bg-gray-100'
                            }`}
                            onClick={closeMenu}
                        >
                            Login
                        </Link>

                        <Link
                            href={ROUTES.REGISTER}
                            className={`block px-3 py-2 rounded-md text-base font-medium ${
                                isActive(ROUTES.REGISTER)
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'text-gray-700 hover:bg-gray-100'
                            }`}
                            onClick={closeMenu}
                        >
                            Register
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
};

export default MobileMenu;
