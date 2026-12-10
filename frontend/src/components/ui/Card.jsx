import React from 'react';

export const Card = ({
  children,
  className = '',
  title,
  subtitle,
  badge,
  action,
  hover = false,
  ...props
}) => {
  return (
    <div
      className={`rounded-xl p-5 sm:p-6 border bg-[var(--surface-card)] border-[var(--border-primary)] shadow-card transition-colors duration-150 ${
        hover ? 'hover:border-[#6658E8]/50' : ''
      } ${className}`}
      {...props}
    >
      {(title || subtitle || badge || action) && (
        <div className="flex items-start justify-between gap-4 mb-4 pb-3.5 border-b border-[var(--border-primary)]">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              {title && (
                <h3 className="text-base sm:text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                  {title}
                </h3>
              )}
              {badge}
            </div>
            {subtitle && (
              <p className="text-xs sm:text-sm mt-1 leading-relaxed text-[var(--text-muted)]">
                {subtitle}
              </p>
            )}
          </div>
          {action && <div className="flex-shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
};

export default Card;
