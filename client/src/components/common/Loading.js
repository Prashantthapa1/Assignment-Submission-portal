'use client';

/**
 * Loading Component
 * Displays a loading spinner with optional message
 */

export const Loading = ({ message = 'Loading...', size = 'medium', fullScreen = false }) => {
  const sizeClasses = {
    small: 'w-6 h-6 border-2',
    medium: 'w-12 h-12 border-3',
    large: 'w-16 h-16 border-4',
  };

  const containerClasses = fullScreen
    ? 'fixed inset-0 flex items-center justify-center bg-white bg-opacity-90 z-50'
    : 'flex items-center justify-center py-8';

  return (
    <div className={containerClasses}>
      <div className="flex flex-col items-center gap-4">
        {/* Spinner */}
        <div
          className={`${sizeClasses[size]} border-blue-500 border-t-transparent rounded-full animate-spin`}
          role="status"
          aria-label="Loading"
        ></div>
        
        {/* Message */}
        {message && (
          <p className="text-gray-600 text-sm font-medium">
            {message}
          </p>
        )}
      </div>
    </div>
  );
};

export default Loading;