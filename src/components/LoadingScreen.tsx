import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const LoadingScreen: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [progress, setProgress] = useState(12);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t1 = setTimeout(() => setProgress(58), 260);
    const t2 = setTimeout(() => setProgress(94), 760);
    const t3 = setTimeout(() => setProgress(100), 1080);
    const t4 = setTimeout(() => setVisible(false), 1280);
    const t5 = setTimeout(() => onDone(), 1600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
    };
  }, [onDone]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.38, ease: 'easeInOut' }}
          className="fixed inset-0 z-[100] bg-ivory bg-grain flex flex-col items-center justify-center px-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="flex flex-col items-center text-center max-w-sm"
          >
            {/* Animated Emblem */}
            <motion.div
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="w-16 h-16 rounded-2xl bg-forest text-ivory flex items-center justify-center shadow-elevated mb-6 border border-sand/30"
            >
              <svg
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-9 h-9"
              >
                <path
                  d="M8.5 22.5C8.5 16.5 12.2 11.5 18.2 10.5C19.5 10.3 20.6 9.3 21.1 8.1C21.8 9.2 22.5 10.6 22.5 12.2C22.5 17.8 18.2 22.5 12.5 22.5H8.5Z"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M22.2 11.2L25 12.3L22.3 13.7"
                  stroke="#C5A77B"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="19.2" cy="12.5" r="1" fill="currentColor" />
                <path
                  d="M11.5 22.5V25.5M15.5 22.5V25.5"
                  stroke="#C5A77B"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </motion.div>

            <h1 className="font-editorial text-4xl text-forest tracking-tight mb-2">Ganaar</h1>
            <p className="text-xs uppercase tracking-[0.2em] text-muted font-medium mb-8">
              Connecting farms. Nourishing communities.
            </p>

            {/* Refined progress bar */}
            <div className="w-52 h-[2px] bg-border rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-forest"
                initial={{ width: '0%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
