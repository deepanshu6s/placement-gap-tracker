import React, { useId } from 'react';

export const Input = ({
  label,
  error,
  helperText,
  id,
  className = '',
  type = 'text',
  icon: Icon,
  ...props
}) => {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs sm:text-sm font-medium mb-1.5 text-[var(--text-primary)]"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--text-muted)]">
            <Icon size={16} aria-hidden="true" />
          </div>
        )}
        <input
          id={inputId}
          type={type}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-lg ${Icon ? 'pl-10 pr-3.5' : 'px-3.5'} py-2 text-sm bg-[var(--surface-input)] text-[var(--text-primary)] border transition-colors focus:outline-none focus:ring-2 disabled:opacity-50 ${
            error
              ? 'border-[#E5484D] focus:border-[#E5484D] focus:ring-[#E5484D]/20'
              : 'border-[var(--border-primary)] hover:border-[#6658E8]/50 focus:border-[#6658E8] focus:ring-[#6658E8]/20'
          } ${className}`}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1.5 text-xs text-[#E5484D] font-medium" role="alert">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p className="mt-1.5 text-xs text-[var(--text-muted)]">{helperText}</p>
      )}
    </div>
  );
};

export default Input;
