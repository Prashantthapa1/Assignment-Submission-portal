'use client';

/**
 * useToast Hook
 * Custom hook to access toast context easily
 */

import { useContext } from 'react';
import { ToastContext } from '../context/ToastContext';

/**
 * Hook to access toast context
 * @returns {object} Toast context value
 * @throws {Error} If used outside ToastProvider
 * 
 * @example
 * const { success, error, warning, info } = useToast();
 * success('User saved successfully!');
 * error('Failed to save user');
 */
export const useToast = () => {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error(
      'useToast must be used within a ToastProvider. ' +
      'Make sure your component is wrapped with <ToastProvider>.'
    );
  }

  return context;
};

export default useToast;
