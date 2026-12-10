import React from 'react';

export const Skeleton = ({ className = 'h-4 w-full' }) => (
  <div
    className={`animate-pulse rounded-lg bg-[#E5E9F2]/70 dark:bg-slate-800 ${className}`}
    aria-hidden="true"
  />
);

export const PageSkeleton = () => (
  <div className="space-y-6 animate-fade-in" aria-busy="true" aria-label="Loading content">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="rounded-xl border border-[var(--border-primary)] bg-[var(--surface-card)] p-5 space-y-3">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-3 w-32" />
        </div>
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 rounded-xl border border-[var(--border-primary)] bg-[var(--surface-card)] p-6 space-y-4">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-44 w-full" />
      </div>
      <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--surface-card)] p-6 space-y-4">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  </div>
);

export default Skeleton;
