import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AurelLogo } from './AurelLogo';

const STEPS = [
  '01 — Initializing terminal',
  '02 — Preparing market environment',
  '03 — Loading chart engine',
  '04 — Synchronizing simulated market',
  '05 — Workspace ready',
];

const VISIT_KEY = 'aurel_visited_session';

interface ApplicationLoaderProps {
  visible: boolean;
  mode: 'initial' | 'launch-terminal';
  reducedMotion?: boolean;
  onComplete: () => void;
}

export const ApplicationLoader: React.FC<ApplicationLoaderProps> = ({
  visible,
  mode,
  reducedMotion = false,
  onComplete,
}) => {
  const [progress, setProgress] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (!visible) return;

    const alreadyVisited =
      typeof window !== 'undefined' && window.sessionStorage.getItem(VISIT_KEY) === '1';
    const totalDuration =
      reducedMotion ? 450 : mode === 'launch-terminal' ? 950 : alreadyVisited ? 1000 : 2100;

    setProgress(0);
    setStepIndex(0);

    const start = performance.now();
    let frameId = 0;
    let done = false;

    const update = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / totalDuration);
      // Smooth ease-out curve
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      setProgress(Math.round(eased * 100));

      const nextStep = Math.min(STEPS.length - 1, Math.floor(ratio * STEPS.length));
      setStepIndex(nextStep);

      if (ratio < 1) {
        frameId = requestAnimationFrame(update);
      } else if (!done) {
        done = true;
        if (typeof window !== 'undefined') {
          window.sessionStorage.setItem(VISIT_KEY, '1');
        }
        window.setTimeout(onComplete, 180);
      }
    };

    frameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frameId);
  }, [visible, mode, reducedMotion, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="aurel-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-graphite text-terminalText overflow-hidden"
          role="status"
          aria-live="polite"
        >
          {/* Subtle architectural grid */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #A6B6A2 1px, transparent 1px), linear-gradient(to bottom, #A6B6A2 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
          />

          {/* Subtle animated market waveform */}
          <svg
            viewBox="0 0 1200 240"
            fill="none"
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-56 opacity-[0.12]"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <motion.path
              d="M0 160 L80 148 L150 154 L220 124 L290 132 L370 102 L440 116 L520 92 L600 108 L680 78 L760 96 L840 68 L920 84 L1000 58 L1090 74 L1200 46"
              stroke="#A6B6A2"
              strokeWidth="1.25"
              initial={{ opacity: 0.25, translateX: -24 }}
              animate={{ opacity: 1, translateX: 0 }}
              transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.path
              d="M0 190 L100 182 L190 186 L280 162 L380 170 L470 144 L560 152 L660 130 L750 140 L850 118 L960 128 L1080 102 L1200 94"
              stroke="#526B59"
              strokeWidth="1"
              initial={{ opacity: 0.15, translateX: 24 }}
              animate={{ opacity: 0.75, translateX: 0 }}
              transition={{ duration: 2.1, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>

          {/* Center wordmark & progress */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center w-full max-w-xs px-6"
          >
            <AurelLogo variant="light" size="lg" />

            <div className="w-full mt-8">
              <div className="h-[1px] w-full bg-darkBorder overflow-hidden">
                <div
                  className="h-full bg-sage transition-all duration-100 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-terminalMuted">
                <span className="tracking-wide truncate pr-3">{STEPS[stepIndex]}</span>
                <span className="tabular-nums-mono text-terminalText/80 shrink-0">
                  {String(progress).padStart(2, '0')}%
                </span>
              </div>
            </div>

            <p className="mt-10 text-[10px] uppercase tracking-[0.22em] text-terminalMuted/60">
              {mode === 'launch-terminal'
                ? 'Entering Local Workstation'
                : 'Local Demonstration Environment'}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
