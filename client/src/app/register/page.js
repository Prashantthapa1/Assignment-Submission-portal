'use client';

/**
 * Register Page
 * Page for user registration
 */

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';
import RegisterForm from '../../components/auth/RegisterForm';
import Loading from '../../components/common/Loading';
import { ROUTES } from '../../lib/utils/constants';

export default function RegisterPage() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  // Only redirect if definitely authenticated (not during loading)
  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push(ROUTES.DASHBOARD);
    }
  }, [isAuthenticated, loading, router]);

  // Show loading while auth is initializing
  if (loading) {
    return (
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-center min-h-[calc(100vh-12rem)]">
          <Loading />
        </div>
      </div>
    );
  }

  // Don't show form if already authenticated (during redirect)
  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="container mx-auto px-4">
      <div className="flex items-center justify-center min-h-[calc(100vh-12rem)]">
        <RegisterForm />
      </div>
    </div>
  );
}