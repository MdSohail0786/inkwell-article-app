'use client';

import clsx from 'clsx';

/**
 * Spinner loader component.
 * size: 'sm' | 'md' | 'lg'
 */
export function Loader({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-10 h-10 border-3',
  };

  return (
    <div
      className={clsx(
        'rounded-full border-ink-700 border-t-amber-500 animate-spin',
        sizes[size],
        className
      )}
      role="status"
      aria-label="Loading..."
    />
  );
}

/**
 * Full-page loading screen.
 */
export function PageLoader() {
  return (
    <div className="fixed inset-0 bg-ink-950 flex items-center justify-center z-50">
      <div className="flex flex-col items-center gap-4">
        <Loader size="lg" />
        <p className="text-ink-400 text-sm animate-pulse">Loading...</p>
      </div>
    </div>
  );
}

/**
 * Skeleton placeholder for article cards.
 */
export function ArticleSkeleton() {
  return (
    <div className="card p-5 animate-pulse">
      <div className="h-5 bg-ink-800 rounded w-3/4 mb-3" />
      <div className="h-3 bg-ink-800 rounded w-full mb-2" />
      <div className="h-3 bg-ink-800 rounded w-5/6 mb-4" />
      <div className="flex gap-2">
        <div className="h-3 bg-ink-800 rounded w-24" />
        <div className="h-3 bg-ink-800 rounded w-16" />
      </div>
    </div>
  );
}
