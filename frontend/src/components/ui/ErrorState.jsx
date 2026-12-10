import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export const ErrorState = ({
  title = 'Unable to load data',
  message = 'An unexpected error occurred while fetching this section.',
  onRetry = null,
}) => (
  <div
    role="alert"
    className="rounded-xl border border-[#E5484D]/30 bg-[#E5484D]/5 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
  >
    <div className="flex items-start gap-3">
      <AlertCircle className="w-5 h-5 text-[#E5484D] flex-shrink-0 mt-0.5" aria-hidden="true" />
      <div>
        <h3 className="text-sm font-semibold text-[#E5484D]">{title}</h3>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">{message}</p>
      </div>
    </div>
    {onRetry && (
      <Button variant="secondary" size="sm" icon={RefreshCw} onClick={onRetry}>
        Retry
      </Button>
    )}
  </div>
);

export default ErrorState;
