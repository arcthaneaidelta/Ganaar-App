import React from 'react';
import { useAurelStore } from '../../store/useAurelStore';
import { Footer } from './Footer';
import { HeroVisualization } from './HeroVisualization';
import { InteractiveTerminalPreview } from './InteractiveTerminalPreview';
import { LandingNavigation } from './LandingNavigation';
import { MarketTicker } from './MarketTicker';
import { ProductFeatureSection } from './ProductFeatureSection';

export const LandingPage: React.FC = () => {
  const launchTerminal = useAurelStore((s) => s.launchTerminal);
  const reducedMotion = useAurelStore((s) => s.settings.reducedMotion);

  const handleDiscoverPlatform = () => {
    const el = document.getElementById('platform');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-porcelain text-charcoal">
      <LandingNavigation onLaunchTerminal={() => launchTerminal()} />
      <main>
        <HeroVisualization
          onLaunchTerminal={() => launchTerminal()}
          onDiscoverPlatform={handleDiscoverPlatform}
          reducedMotion={reducedMotion}
        />
        <MarketTicker onSelectAsset={(symbol) => launchTerminal(symbol)} />
        <ProductFeatureSection onLaunchTerminal={(symbol) => launchTerminal(symbol)} />
        <InteractiveTerminalPreview onLaunchTerminal={(symbol) => launchTerminal(symbol)} />
      </main>
      <Footer onLaunchTerminal={() => launchTerminal()} />
    </div>
  );
};
