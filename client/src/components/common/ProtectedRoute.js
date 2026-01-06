'use client';

/**
 * ProtectedRoute Component
 * Wrapper component that protects routes from unauthorized access
 */

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';
import Loading from './Loading';
import { ROUTES } from '../../lib/utils/constants';

/**
 * Protect routes based on authentication and roles
 * @param {object} props
 * @param {React.ReactNode} props.children - Child components to render if authorized
 * @param {string[]} props.allowedRoles - Array of roles allowed to access (optional)
 * @param {string} props.redirectTo - Route to redirect if unauthorized
 */
export const ProtectedRoute = ({ 
  children, 
  allowedRoles = null, 
  redirectTo = ROUTES.LOGIN 
}) => {
  const { isAuthenticated, loading, user, canAccess } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Wait for auth to load
    if (loading) return;

    // Check authentication
    if (!isAuthenticated) {
      router.push(redirectTo);
      return;
    }

    // Check role-based access if roles are specified
    if (allowedRoles && !canAccess(allowedRoles)) {
      router.push(ROUTES.DASHBOARD); // Redirect to dashboard if no access
    }
  }, [isAuthenticated, loading, user, allowedRoles, router, redirectTo, canAccess]);

  // Show loading while checking auth
  if (loading) {
    return <Loading message="Checking authentication..." fullScreen />;
  }

  // Show nothing while redirecting
  if (!isAuthenticated) {
    return null;
  }

  // Check role access
  if (allowedRoles && !canAccess(allowedRoles)) {
    return null;
  }

  // Render children if authorized
  return <>{children}</>;
};

export default ProtectedRoute;