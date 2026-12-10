import React from 'react';
import { Info, AlertTriangle, AlertCircle, CheckCircle2 } from 'lucide-react';

export const Alert = ({ children, variant = 'info', title, className = '' }) => {
  const configs = {
    info: {
      bg: 'bg-[#6658E8]/5',
      border: 'border-[#6658E8]/25',
      titleColor: 'text-[#6658E8]',
      iconColor: 'text-[#6658E8]',
      Icon: Info,
    },
    warning: {
      bg: 'bg-[#F4B45F]/10',
      border: 'border-[#F4B45F]/35',
      titleColor: 'text-[#A96810]',
      iconColor: 'text-[#D9923B]',
      Icon: AlertTriangle,
    },
    danger: {
      bg: 'bg-[#E5484D]/5',
      border: 'border-[#E5484D]/30',
      titleColor: 'text-[#E5484D]',
      iconColor: 'text-[#E5484D]',
      Icon: AlertCircle,
    },
    error: {
      bg: 'bg-[#E5484D]/5',
      border: 'border-[#E5484D]/30',
      titleColor: 'text-[#E5484D]',
      iconColor: 'text-[#E5484D]',
      Icon: AlertCircle,
    },
    success: {
      bg: 'bg-[#12B891]/8',
      border: 'border-[#12B891]/30',
      titleColor: 'text-[#0E9374]',
      iconColor: 'text-[#12B891]',
      Icon: CheckCircle2,
    },
  };

  const config = configs[variant] || configs.info;
  const { Icon } = config;

  return (
    <div
      className={`p-3.5 sm:p-4 rounded-xl border ${config.bg} ${config.border} flex items-start gap-3 text-xs sm:text-sm ${className}`}
      role="alert"
    >
      <Icon className={`w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 mt-0.5 ${config.iconColor}`} aria-hidden="true" />
      <div className="flex-1 space-y-0.5">
        {title && <h5 className={`font-semibold text-xs sm:text-sm ${config.titleColor}`}>{title}</h5>}
        <div className="leading-relaxed text-[var(--text-secondary)]">{children}</div>
      </div>
    </div>
  );
};

export default Alert;
