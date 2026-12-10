import React from 'react';

export const PageWrapper = ({ title, subtitle, action, children, className = '' }) => {
  return (
    <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-fade-in ${className}`}>
      {(title || subtitle || action) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            {title && (
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-sm text-[var(--text-muted)] mt-1 max-w-3xl leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
          {action && <div className="flex-shrink-0 flex items-center gap-2.5 flex-wrap">{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
};

export default PageWrapper;
