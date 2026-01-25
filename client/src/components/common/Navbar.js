'use client';

/**
 * Navbar Component
 * Navigation bar with authentication state and user menu
 */

import Link from 'next/link';
import { ROUTES } from '../../lib/utils/constants';
import { useNavbar } from '../../hooks/useNavbar';
import DesktopMenu from './navbar/DesktopMenu';
import MobileMenu from './navbar/MobileMenu';

export const Navbar = () => {
  const {
    isAuthenticated,
    user,
    isMenuOpen,
    toggleMenu,
    closeMenu,
    handleLogout,
    isActive
  } = useNavbar();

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
          <DesktopMenu 
            isAuthenticated={isAuthenticated}
            user={user}
            handleLogout={handleLogout}
            isActive={isActive}
          />

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={toggleMenu}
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
      <MobileMenu 
        isAuthenticated={isAuthenticated}
        user={user}
        handleLogout={handleLogout}
        isActive={isActive}
        isMenuOpen={isMenuOpen}
        closeMenu={closeMenu}
      />
    </nav>
  );
};

export default Navbar;
