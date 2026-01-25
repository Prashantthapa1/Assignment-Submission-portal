'use client';

/**
 * Home Page
 * Landing page with redirect to login
 * Note: next.config.mjs handles automatic redirect to /login
 */

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../hooks/useAuth';
import { ROUTES } from '../lib/utils/constants';
import LandingPage from '../components/home/LandingPage';
import Loading from '../components/common/Loading';

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (isAuthenticated) {
        router.push(ROUTES.DASHBOARD);
      } else {
        router.push(ROUTES.LOGIN); 
      }
    }
  }, [isAuthenticated, loading, router]);

  // Show loading while checking auth
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
         <Loading />
      </div>
    );
  }

  // Show fallback content (this should rarely be seen due to redirects)
  return <LandingPage />;
}
