import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAurelStore } from '../../store/useAurelStore';

export const ConfirmationDialog: React.FC = () => {
  const confirmation = useAurelStore((s) => s.confirmation);
  const closeConfirmation = useAurelStore((s) => s.closeConfirmation);

  useEffect(() => {
    if (!confirmation?.isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeConfirmation();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmation?.isOpen, closeConfirmation]);

  return (
    <AnimatePresence>
      {confirmation?.isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4"
          onClick={closeConfirmation}
          role="dialog"
          aria-modal="true"
          aria-labelledby="aurel-confirm-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-control border border-darkBorder bg-charcoalGreen text-terminalText shadow-terminal p-6"
          >
            <h3 id="aurel-confirm-title" className="text-base font-medium text-terminalText">
              {confirmation.title}
            </h3>
            <p className="mt-2 text-sm text-terminalMuted leading-relaxed">
              {confirmation.description}
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={closeConfirmation}
                className="h-9 px-4 rounded-terminal border border-darkBorder text-xs font-medium text-terminalMuted hover:text-terminalText hover:bg-terminalHover transition-colors"
              >
                {confirmation.cancelLabel ?? 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const fn = confirmation.onConfirm;
                  closeConfirmation();
                  fn();
                }}
                className={`h-9 px-4 rounded-terminal text-xs font-medium transition-colors ${
                  confirmation.destructive
                    ? 'bg-brick text-white hover:bg-brick/90'
                    : 'bg-forest text-white hover:bg-forest/90'
                }`}
              >
                {confirmation.confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
