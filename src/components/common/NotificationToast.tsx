import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';
import { useAurelStore } from '../../store/useAurelStore';

export const NotificationToast: React.FC = () => {
  const toasts = useAurelStore((s) => s.toasts);
  const dismissToast = useAurelStore((s) => s.dismissToast);

  return (
    <div
      className="fixed top-16 right-4 z-[85] flex flex-col gap-2.5 w-[320px] max-w-[calc(100vw-2rem)] pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const accentClass =
            toast.tone === 'positive'
              ? 'bg-terminalBuy'
              : toast.tone === 'negative'
              ? 'bg-terminalSell'
              : 'bg-sage';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 24, y: -4 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto relative overflow-hidden rounded-control border border-darkBorder bg-charcoalGreen/95 backdrop-blur-sm text-terminalText shadow-terminal"
            >
              <div className={`absolute left-0 top-0 bottom-0 w-[3px] ${accentClass}`} />
              <div className="pl-4 pr-3 py-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    {toast.tone === 'positive' ? (
                      <ArrowUpRight className="w-3.5 h-3.5 text-terminalBuy shrink-0" />
                    ) : toast.tone === 'negative' ? (
                      <ArrowDownRight className="w-3.5 h-3.5 text-terminalSell shrink-0" />
                    ) : (
                      <Activity className="w-3.5 h-3.5 text-sage shrink-0" />
                    )}
                    <p className="text-[10px] font-medium tracking-[0.16em] uppercase text-terminalMuted">
                      {toast.title}
                    </p>
                  </div>
                  {toast.subtitle && (
                    <p className="mt-1 text-xs font-medium text-terminalText leading-snug">
                      {toast.subtitle}
                    </p>
                  )}
                  {toast.detail && (
                    <p className="mt-0.5 text-[11px] tabular-nums-mono text-terminalMuted">
                      {toast.detail}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Dismiss notification"
                  className="p-1 text-terminalMuted hover:text-terminalText transition-colors rounded"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
