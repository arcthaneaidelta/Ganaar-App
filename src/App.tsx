import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ApplicationLoader } from './components/common/ApplicationLoader';
import { ConfirmationDialog } from './components/common/ConfirmationDialog';
import { NotificationToast } from './components/common/NotificationToast';
import { LandingPage } from './components/landing/LandingPage';
import { TradingTerminal } from './components/terminal/TradingTerminal';
import { marketEngine } from './engine/marketSimulation';
import { sharedClock } from './hooks/useClock';
import { useAurelStore } from './store/useAurelStore';

export const App: React.FC = () => {
  const view = useAurelStore((s) => s.view);
  const isTransitioning = useAurelStore((s) => s.isTransitioning);
  const transitionMode = useAurelStore((s) => s.transitionMode);
  const reducedMotion = useAurelStore((s) => s.settings.reducedMotion);
  const finishInitialLoad = useAurelStore((s) => s.finishInitialLoad);
  const settleExpiredTrades = useAurelStore((s) => s.settleExpiredTrades);

  // Start centralized market simulation & centralized 1s trade settlement check
  useEffect(() => {
    marketEngine.start();
    const unsubscribeClock = sharedClock.subscribe(() => {
      settleExpiredTrades();
    });
    return () => {
      unsubscribeClock();
      marketEngine.stop();
    };
  }, [settleExpiredTrades]);

  // Apply reduced-motion class on root
  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', reducedMotion);
  }, [reducedMotion]);

  return (
    <>
      <ApplicationLoader
        visible={isTransitioning}
        mode={transitionMode}
        reducedMotion={reducedMotion}
        onComplete={finishInitialLoad}
      />

      <AnimatePresence mode="wait">
        {view === 'landing' ? (
          <motion.div
            key="landing-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.1 : 0.3 }}
          >
            <LandingPage />
          </motion.div>
        ) : (
          <motion.div
            key="terminal-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.1 : 0.3 }}
          >
            <TradingTerminal />
          </motion.div>
        )}
      </AnimatePresence>

      <NotificationToast />
      <ConfirmationDialog />
    </>
  );
};

export default App;
