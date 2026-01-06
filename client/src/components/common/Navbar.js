'use client';

/**
 * Navbar Component
 * Navigation bar with authentication state and user menu
 */

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';
import { ROUTES, USER_ROLES, ROLE_LABELS } from '../../lib/utils/constants';

export const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const isActive = (path) => pathname === path;

  return (
    <nav className="bg-white shadow-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo/Brand */}
          <div className="flex items-center">
            <Link 
              href={isAuthenticated ? ROUTES.DASHBOARD : ROUTES.HOME}
              className="text-xl font-bold text-blue-600 hover:text-blue-700 transition-colors"
            >
              Assignment Portal
            </Link>
          </div>

          {/* Desktop Navigation */}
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

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-md text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Toggle menu"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {isMenuOpen ? (
                  <path d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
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
                  onClick={() => setIsMenuOpen(false)}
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
                    onClick={() => setIsMenuOpen(false)}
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
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Students
                  </Link>
                )}

                <Link
                  href={ROUTES.PROFILE}
                  className={`block px-3 py-2 rounded-md text-base font-medium ${
                    isActive(ROUTES.PROFILE)
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Profile
                </Link>

                <button
                  onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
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
                  onClick={() => setIsMenuOpen(false)}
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
                  onClick={() => setIsMenuOpen(false)}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;