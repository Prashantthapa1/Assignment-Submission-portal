'use client';

/**
 * Profile Page
 * User profile with information and password change
 */

import { useAuth } from '../../hooks/useAuth';
import { useChangePassword } from '../../hooks/useChangePassword';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import ProfileInfo from '../../components/auth/ProfileInfo';
import ChangePasswordForm from '../../components/auth/ChangePasswordForm';

function ProfileContent() {
  const { user } = useAuth();
  const { 
    changePassword, 
    loading, 
    error, 
    success,
    resetState
  } = useChangePassword(user?.id);

  if (!user) {
    return null;
  }

  const handlePasswordChangeSubmit = async (formData) => {
    // If previous attempt was successful, reset state before new attempt (though usually form clears)
    if (success) resetState();
    
    await changePassword({
      currentPassword: formData.currentPassword,
      newPassword: formData.newPassword,
      confirmPassword: formData.confirmPassword
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Account</h1>
      
      {/* Profile Information View */}
      <ProfileInfo user={user} />

      {/* Change Password View */}
      <ChangePasswordForm 
        onSubmit={handlePasswordChangeSubmit}
        loading={loading}
        error={error}
        success={success}
      />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}