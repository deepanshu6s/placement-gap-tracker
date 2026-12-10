import React from 'react';
import { Inbox } from 'lucide-react';

export const EmptyState = ({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = '',
  action = null,
  className = '',
}) => (
  <div
    className={`rounded-xl border border-dashed border-[var(--border-primary)] bg-[var(--surface-card)] px-6 py-12 text-center flex flex-col items-center justify-center ${className}`}
  >
    <div className="w-12 h-12 rounded-xl bg-[#6658E8]/10 text-[#6658E8] flex items-center justify-center mb-4">
      <Icon size={24} aria-hidden="true" />
    </div>
    <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
    {description && (
      <p className="text-sm text-[var(--text-muted)] max-w-md mt-1.5 leading-relaxed">{description}</p>
    )}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
