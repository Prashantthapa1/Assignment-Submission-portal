'use client';

/**
 * Dashboard Page
 * Main dashboard with role-based content
 */

import { useAuth } from '../../hooks/useAuth';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { USER_ROLES, ROLE_LABELS } from '../../lib/utils/constants';

function DashboardContent() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return null;
  }

  // Role-based dashboard content
  const renderRoleBasedContent = () => {
    switch (user.role) {
      case USER_ROLES.ADMIN:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Stats Cards */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
                <h3 className="text-gray-500 text-sm font-medium">Total Users</h3>
                <p className="text-3xl font-bold text-gray-900 mt-2">--</p>
                <p className="text-gray-600 text-xs mt-2">Manage all users</p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
                <h3 className="text-gray-500 text-sm font-medium">Total Assignments</h3>
                <p className="text-3xl font-bold text-gray-900 mt-2">--</p>
                <p className="text-gray-600 text-xs mt-2">Track all assignments</p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
                <h3 className="text-gray-500 text-sm font-medium">Submissions</h3>
                <p className="text-3xl font-bold text-gray-900 mt-2">--</p>
                <p className="text-gray-600 text-xs mt-2">Monitor submissions</p>
              </div>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Admin Panel</h3>
              <p className="text-blue-700 mb-4">
                As an administrator, you have full access to manage users, assignments, and submissions.
              </p>
              <div className="space-y-2">
                <p className="text-sm text-blue-600">✓ User management</p>
                <p className="text-sm text-blue-600">✓ Assignment oversight</p>
                <p className="text-sm text-blue-600">✓ System configuration</p>
                <p className="text-sm text-blue-600">✓ Analytics and reports</p>
              </div>
            </div>
          </div>
        );

      case USER_ROLES.TEACHER:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Stats Cards */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
                <h3 className="text-gray-500 text-sm font-medium">My Assignments</h3>
                <p className="text-3xl font-bold text-gray-900 mt-2">--</p>
                <p className="text-gray-600 text-xs mt-2">Created assignments</p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
                <h3 className="text-gray-500 text-sm font-medium">Pending Reviews</h3>
                <p className="text-3xl font-bold text-gray-900 mt-2">--</p>
                <p className="text-gray-600 text-xs mt-2">Needs grading</p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
                <h3 className="text-gray-500 text-sm font-medium">Students</h3>
                <p className="text-3xl font-bold text-gray-900 mt-2">--</p>
                <p className="text-gray-600 text-xs mt-2">Active students</p>
              </div>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-green-900 mb-2">Teacher Dashboard</h3>
              <p className="text-green-700 mb-4">
                Manage your assignments, review student submissions, and provide feedback.
              </p>
              <div className="space-y-2">
                <p className="text-sm text-green-600">✓ Create and manage assignments</p>
                <p className="text-sm text-green-600">✓ Review student submissions</p>
                <p className="text-sm text-green-600">✓ Grade and provide feedback</p>
                <p className="text-sm text-green-600">✓ View student progress</p>
              </div>
            </div>
          </div>
        );

      case USER_ROLES.STUDENT:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Stats Cards */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
                <h3 className="text-gray-500 text-sm font-medium">Assignments</h3>
                <p className="text-3xl font-bold text-gray-900 mt-2">--</p>
                <p className="text-gray-600 text-xs mt-2">Available assignments</p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
                <h3 className="text-gray-500 text-sm font-medium">Completed</h3>
                <p className="text-3xl font-bold text-gray-900 mt-2">--</p>
                <p className="text-gray-600 text-xs mt-2">Submitted work</p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
                <h3 className="text-gray-500 text-sm font-medium">Pending</h3>
                <p className="text-3xl font-bold text-gray-900 mt-2">--</p>
                <p className="text-gray-600 text-xs mt-2">Due soon</p>
              </div>
            </div>
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-purple-900 mb-2">Student Dashboard</h3>
              <p className="text-purple-700 mb-4">
                View your assignments, submit your work, and track your progress.
              </p>
              <div className="space-y-2">
                <p className="text-sm text-purple-600">✓ View available assignments</p>
                <p className="text-sm text-purple-600">✓ Submit your work</p>
                <p className="text-sm text-purple-600">✓ Track grades and feedback</p>
                <p className="text-sm text-purple-600">✓ Monitor deadlines</p>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
            <p className="text-gray-700">Invalid role. Please contact support.</p>
          </div>
        );
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">
          Welcome back, <span className="font-semibold">{user.name}</span>! ({ROLE_LABELS[user.role]})
        </p>
      </div>

      {/* Role-based Content */}
      {renderRoleBasedContent()}

      {/* Quick Actions */}
      <div className="mt-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {user.role === USER_ROLES.ADMIN && (
            <>
              <button className="bg-white hover:bg-gray-50 border border-gray-200 rounded-lg p-4 text-left transition-colors">
                <div className="text-blue-600 text-2xl mb-2">👥</div>
                <h3 className="font-semibold text-gray-900">Manage Users</h3>
                <p className="text-sm text-gray-500 mt-1">Add, edit, or remove users</p>
              </button>
              <button className="bg-white hover:bg-gray-50 border border-gray-200 rounded-lg p-4 text-left transition-colors">
                <div className="text-green-600 text-2xl mb-2">📊</div>
                <h3 className="font-semibold text-gray-900">View Reports</h3>
                <p className="text-sm text-gray-500 mt-1">Analytics and insights</p>
              </button>
            </>
          )}
          {user.role === USER_ROLES.TEACHER && (
            <>
              <button className="bg-white hover:bg-gray-50 border border-gray-200 rounded-lg p-4 text-left transition-colors">
                <div className="text-green-600 text-2xl mb-2">➕</div>
                <h3 className="font-semibold text-gray-900">Create Assignment</h3>
                <p className="text-sm text-gray-500 mt-1">Add new assignment</p>
              </button>
              <button className="bg-white hover:bg-gray-50 border border-gray-200 rounded-lg p-4 text-left transition-colors">
                <div className="text-yellow-600 text-2xl mb-2">✍️</div>
                <h3 className="font-semibold text-gray-900">Grade Submissions</h3>
                <p className="text-sm text-gray-500 mt-1">Review pending work</p>
              </button>
            </>
          )}
          {user.role === USER_ROLES.STUDENT && (
            <>
              <button className="bg-white hover:bg-gray-50 border border-gray-200 rounded-lg p-4 text-left transition-colors">
                <div className="text-purple-600 text-2xl mb-2">📝</div>
                <h3 className="font-semibold text-gray-900">View Assignments</h3>
                <p className="text-sm text-gray-500 mt-1">See available work</p>
              </button>
              <button className="bg-white hover:bg-gray-50 border border-gray-200 rounded-lg p-4 text-left transition-colors">
                <div className="text-green-600 text-2xl mb-2">📤</div>
                <h3 className="font-semibold text-gray-900">Submit Work</h3>
                <p className="text-sm text-gray-500 mt-1">Upload your submission</p>
              </button>
            </>
          )}
          <button className="bg-white hover:bg-gray-50 border border-gray-200 rounded-lg p-4 text-left transition-colors">
            <div className="text-blue-600 text-2xl mb-2">👤</div>
            <h3 className="font-semibold text-gray-900">My Profile</h3>
            <p className="text-sm text-gray-500 mt-1">View and edit profile</p>
          </button>
        </div>
      </div>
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