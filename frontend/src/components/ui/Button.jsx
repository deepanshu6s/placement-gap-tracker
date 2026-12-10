import React from 'react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  icon: Icon,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6658E8] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none';

  const variantClasses = {
    primary: 'bg-[#6658E8] hover:bg-[#5546D6] text-white shadow-sm',
    secondary: 'bg-[var(--surface-card)] hover:bg-[var(--surface-hover)] text-[var(--text-primary)] border border-[var(--border-primary)]',
    outline: 'border border-[#6658E8] text-[#6658E8] hover:bg-[#6658E8]/10 bg-transparent',
    teal: 'bg-[#12B891] hover:bg-[#0E9374] text-white shadow-sm',
    accent: 'bg-[#F4B45F] hover:bg-[#E09E45] text-[#101828]',
    ghost: 'bg-transparent hover:bg-[var(--surface-hover)] text-[var(--text-secondary)]',
    danger: 'bg-[#E5484D]/10 hover:bg-[#E5484D]/15 text-[#E5484D] border border-[#E5484D]/35',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs gap-1.5 min-h-[34px]',
    md: 'px-4 py-2 text-sm gap-2 min-h-[40px]',
    lg: 'px-5 py-2.5 text-base gap-2.5 min-h-[44px]',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseStyles} ${variantClasses[variant] || variantClasses.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {Icon && <Icon size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} className="flex-shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
};

export default Button;
