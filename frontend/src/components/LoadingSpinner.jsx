/**
 * Vakilix++ — Loading Spinner Component
 * Elegant loading states for various contexts.
 */

import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ text = 'Loading...', size = 'md' }) {
  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8">
      <Loader2 className={`${sizeClasses[size]} text-primary animate-spin`} />
      <p className="text-sm text-gray-500 font-medium">{text}</p>
    </div>
  );
}

export function SkeletonCard({ count = 3 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-lg shadow-md p-6 space-y-3">
          <div className="flex items-center gap-3">
            <div className="skeleton w-8 h-8 rounded" />
            <div className="skeleton h-5 w-40" />
            <div className="skeleton h-6 w-20 rounded-full" />
          </div>
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-3/4" />
        </div>
      ))}
    </div>
  );
}

export function FullPageLoader({ text = 'Analyzing your document...' }) {
  return (
    <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="text-center">
        <div className="relative w-20 h-20 mx-auto mb-4">
          <div className="absolute inset-0 border-4 border-blue-200 rounded-full" />
          <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-lg font-medium text-gray-700">{text}</p>
        <p className="text-sm text-gray-400 mt-1">This may take a few seconds...</p>
      </div>
    </div>
  );
}

export default LoadingSpinner;
