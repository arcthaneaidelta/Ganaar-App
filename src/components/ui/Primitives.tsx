import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, AlertTriangle, Info, AlertCircle } from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'sand';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-forest/30 active:scale-[0.985] disabled:opacity-50 disabled:pointer-events-none';
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-forest text-ivory hover:bg-forest-deep shadow-soft',
    secondary: 'bg-linen text-forest hover:bg-sand/30',
    outline: 'border border-border bg-white text-charcoal hover:border-forest/40 hover:bg-cream',
    ghost: 'text-charcoal hover:bg-linen/70',
    danger: 'bg-error text-white hover:bg-error/90',
    sand: 'bg-sand text-forest-deep hover:bg-sand-light font-semibold',
  };
  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'text-xs px-3 py-2 min-h-[34px]',
    md: 'text-sm px-4 py-2.5 min-h-[42px]',
    lg: 'text-sm sm:text-base px-6 py-3 min-h-[48px]',
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export type BadgeVariant = 'neutral' | 'success' | 'warning' | 'error' | 'info' | 'forest' | 'sand';

export const Badge: React.FC<{
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}> = ({ variant = 'neutral', children, className = '' }) => {
  const styles: Record<BadgeVariant, string> = {
    neutral: 'bg-linen/80 text-charcoal border-border',
    success: 'bg-success/15 text-success border-success/25',
    warning: 'bg-warning/15 text-warning border-warning/25',
    error: 'bg-error/15 text-error border-error/25',
    info: 'bg-info/15 text-info border-info/25',
    forest: 'bg-forest/10 text-forest border-forest/20',
    sand: 'bg-sand/20 text-forest-deep border-sand/35',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, maxWidth = 'md', children }) => {
  const widths = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-forest-deep/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={`relative w-full ${widths[maxWidth]} bg-cream border border-border rounded-2xl shadow-panel max-h-[90vh] flex flex-col overflow-hidden`}
          >
            {(title || subtitle) && (
              <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-border bg-white/70">
                <div>
                  {title && <h3 className="text-lg font-semibold text-forest">{title}</h3>}
                  {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
                </div>
                <button
                  onClick={onClose}
                  aria-label="Fermer"
                  className="p-1.5 rounded-lg text-muted hover:text-charcoal hover:bg-linen/70 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
            <div className="p-6 overflow-y-auto">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const ConfirmDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
}> = ({ open, onClose, onConfirm, title, description, confirmLabel = 'Confirmer', danger = false }) => (
  <Modal open={open} onClose={onClose} title={title} maxWidth="sm">
    <p className="text-sm text-charcoal/80 leading-relaxed mb-6">{description}</p>
    <div className="flex items-center justify-end gap-3">
      <Button variant="outline" onClick={onClose}>
        Annuler
      </Button>
      <Button
        variant={danger ? 'danger' : 'primary'}
        onClick={() => {
          onConfirm();
          onClose();
        }}
      >
        {confirmLabel}
      </Button>
    </div>
  </Modal>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-14 px-6 bg-white/70 border border-dashed border-border rounded-2xl">
    <div className="w-12 h-12 rounded-xl bg-linen flex items-center justify-center text-forest mb-4">
      {icon}
    </div>
    <h3 className="text-base font-semibold text-forest mb-1">{title}</h3>
    <p className="text-sm text-muted max-w-sm mb-5">{description}</p>
    {action}
  </div>
);

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useGanaar();

  const iconFor = (variant?: string) => {
    switch (variant) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-error shrink-0 mt-0.5" />;
      default:
        return <Info className="w-4 h-4 text-info shrink-0 mt-0.5" />;
    }
  };

  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-[60] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className="pointer-events-auto bg-white border border-border rounded-xl shadow-elevated px-4 py-3 flex items-start gap-3"
          >
            {iconFor(t.variant)}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-charcoal">{t.title}</p>
              {t.description && <p className="text-xs text-muted mt-0.5">{t.description}</p>}
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              className="text-muted hover:text-charcoal p-0.5"
              aria-label="Fermer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
