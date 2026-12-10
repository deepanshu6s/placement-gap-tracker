import React from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useUiStore } from '../../store/uiStore';

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const STYLES = {
  success: 'border-[#12B891]/40 text-[#0E9374]',
  error: 'border-[#E5484D]/40 text-[#E5484D]',
  warning: 'border-[#F4B45F]/50 text-[#A96810]',
  info: 'border-[#6658E8]/40 text-[#6658E8]',
};

export const ToastContainer = () => {
  const toasts = useUiStore((s) => s.toasts);
  const removeToast = useUiStore((s) => s.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none"
    >
      {toasts.map((toast) => {
        const Icon = ICONS[toast.type] || Info;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border bg-[var(--surface-card)] shadow-elevated animate-fade-in ${
              STYLES[toast.type] || STYLES.info
            }`}
          >
            <Icon size={18} className="flex-shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex-1 min-w-0">
              {toast.title && (
                <p className="text-xs font-semibold text-[var(--text-primary)]">{toast.title}</p>
              )}
              {toast.message && (
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">{toast.message}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-0.5"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
