import React from 'react';

export const Badge = ({ children, variant = 'neutral', size = 'md', className = '' }) => {
  const variants = {
    neutral: 'bg-[var(--surface-hover)] text-[var(--text-secondary)] border-[var(--border-primary)]',
    indigo: 'bg-[#6658E8]/10 text-[#6658E8] border-[#6658E8]/25',
    violet: 'bg-[#8875F6]/10 text-[#735FF2] border-[#8875F6]/25',
    teal: 'bg-[#12B891]/10 text-[#0E9374] border-[#12B891]/30',
    success: 'bg-[#12B891]/10 text-[#0E9374] border-[#12B891]/30',
    amber: 'bg-[#F4B45F]/15 text-[#A96810] border-[#F4B45F]/40',
    warning: 'bg-[#F4B45F]/15 text-[#A96810] border-[#F4B45F]/40',
    coral: 'bg-[#E5484D]/10 text-[#E5484D] border-[#E5484D]/30',
    danger: 'bg-[#E5484D]/10 text-[#E5484D] border-[#E5484D]/30',
    error: 'bg-[#E5484D]/10 text-[#E5484D] border-[#E5484D]/30',
    info: 'bg-[#6658E8]/10 text-[#6658E8] border-[#6658E8]/25',
    // Legacy aliases
    orange: 'bg-[#6658E8]/10 text-[#6658E8] border-[#6658E8]/25',
    cyan: 'bg-[#12B891]/10 text-[#0E9374] border-[#12B891]/30',
    lime: 'bg-[#12B891]/10 text-[#0E9374] border-[#12B891]/30',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-[11px] font-medium',
    md: 'px-2.5 py-0.5 text-xs font-semibold',
    lg: 'px-3 py-1 text-xs font-semibold',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border ${variants[variant] || variants.neutral} ${sizes[size] || sizes.md} transition-colors ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
