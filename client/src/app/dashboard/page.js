'use client';

/**
 * Dashboard Page (Controller)
 * Main dashboard that orchestrates data fetching and role-based view rendering.
 */

import { useAuth } from '../../hooks/useAuth';
import { useDashboard } from '../../hooks/useDashboard';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { USER_ROLES, ROLE_LABELS } from '../../lib/utils/constants';

// View Components
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import AdminView from '../../components/dashboard/AdminView';
import TeacherView from '../../components/dashboard/TeacherView';
import StudentView from '../../components/dashboard/StudentView';

function DashboardContent() {
  const { user, isAuthenticated } = useAuth();
  const { stats, loading } = useDashboard();

  if (!isAuthenticated || !user) {
    return null;
  }

  // Role-based View Selection
  const renderRoleBasedContent = () => {
    switch (user.role) {
      case USER_ROLES.ADMIN:
        return <AdminView stats={stats} loading={loading} />;
      
      case USER_ROLES.TEACHER:
        return <TeacherView stats={stats} loading={loading} />;
      
      case USER_ROLES.STUDENT:
        return <StudentView stats={stats} loading={loading} />;
      
      default:
        return (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
            <p className="text-gray-700">Invalid role configuration.</p>
          </div>
        );
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <DashboardHeader 
        user={user} 
        roleLabel={ROLE_LABELS[user.role]} 
      />
      {renderRoleBasedContent()}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
