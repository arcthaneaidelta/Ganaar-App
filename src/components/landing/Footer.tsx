import React from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { AurelLogo } from '../common/AurelLogo';

interface FooterProps {
  onLaunchTerminal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onLaunchTerminal }) => {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer id="about" className="bg-graphite text-terminalText border-t border-darkBorder">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-darkBorder">
          {/* Left: Branding */}
          <div className="md:col-span-5 space-y-4">
            <AurelLogo variant="light" showDescriptor size="md" />
            <p className="text-sm text-terminalMuted leading-relaxed max-w-sm">
              A focused local trading terminal demonstration built around precision Japanese
              candlestick charting, deterministic simulated market feeds, and local session control.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onLaunchTerminal}
                className="h-9 px-4 rounded-terminal border border-darkBorder bg-charcoalGreen text-xs font-medium text-terminalText hover:border-sage/60 inline-flex items-center gap-1.5 transition-colors"
              >
                Open Trading Terminal
                <ArrowUpRight className="w-3.5 h-3.5 text-sage" />
              </button>
            </div>
          </div>

          {/* Center: Navigation */}
          <div className="md:col-span-3 space-y-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-terminalMuted">
              Architecture
            </p>
            <ul className="space-y-2.5 text-sm text-terminalMuted">
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('platform')}
                  className="hover:text-terminalText transition-colors"
                >
                  Platform
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('technology')}
                  className="hover:text-terminalText transition-colors"
                >
                  Charting Engine
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('features')}
                  className="hover:text-terminalText transition-colors"
                >
                  Trading Simulation
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onLaunchTerminal}
                  className="hover:text-terminalText transition-colors"
                >
                  Session Settings
                </button>
              </li>
            </ul>
          </div>

          {/* Right: Project Info */}
          <div className="md:col-span-4 space-y-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-terminalMuted">
              Project Information
            </p>
            <p className="text-sm text-terminalMuted leading-relaxed">
              Frontend-only interactive workstation engineered with React, TypeScript, TradingView
              Lightweight Charts, and Three.js. Structured for future desktop packaging via Electron.
            </p>
            <div className="pt-2 flex items-center gap-4">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 text-xs text-sage hover:text-terminalText transition-colors"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                Back to top
              </button>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-terminalMuted/80">
          <p>Copyright 2026 AUREL. Local demonstration environment.</p>
          <p>
            All prices, charts, and executions use local simulated demonstration data. No real
            brokerage or live execution is connected.
          </p>
        </div>
      </div>
    </footer>
  );
};
