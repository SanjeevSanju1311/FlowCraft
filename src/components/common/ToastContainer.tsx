import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useAppStore } from '../../store/appStore';

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  return (
    <div
      className="fixed bottom-4 right-4 z-90 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const badge =
            toast.type === 'success' ? (
              <span className="w-7 h-7 rounded-lg bg-[#ECFDF5] border border-[#059669]/20 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4 text-[#059669]" />
              </span>
            ) : toast.type === 'error' ? (
              <span className="w-7 h-7 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 flex items-center justify-center shrink-0">
                <AlertCircle className="w-4 h-4 text-[#DC2626]" />
              </span>
            ) : toast.type === 'warning' ? (
              <span className="w-7 h-7 rounded-lg bg-[#FFFBEB] border border-[#D97706]/20 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4 text-[#D97706]" />
              </span>
            ) : (
              <span className="w-7 h-7 rounded-lg bg-brand-soft border border-brand/20 flex items-center justify-center shrink-0">
                <Info className="w-4 h-4 text-brand" />
              </span>
            );

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              className="pointer-events-auto bg-white/95 backdrop-blur-xl border border-[#121316]/10 rounded-2xl shadow-[0_16px_40px_-12px_rgba(18,19,22,0.22)] px-4 py-3.5 flex items-start gap-3"
            >
              {badge}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#121316] leading-snug">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-[#8E93A2] hover:text-[#121316] p-1 rounded-lg hover:bg-black/4 transition-colors"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
