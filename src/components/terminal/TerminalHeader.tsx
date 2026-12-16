import React from 'react';
import {
  LogOut,
  Maximize2,
  Minimize2,
  Settings,
  SlidersHorizontal,
} from 'lucide-react';
import { formatCurrency, formatPercent, formatPrice } from '../../engine/assets';
import { useAssetQuote } from '../../hooks/useMarketQuotes';
import { useAurelStore } from '../../store/useAurelStore';
import { AurelLogo } from '../common/AurelLogo';
import { AssetSelector } from './AssetSelector';

interface TerminalHeaderProps {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenMobileTicket?: () => void;
}

export const TerminalHeader: React.FC<TerminalHeaderProps> = ({
  isFullscreen,
  onToggleFullscreen,
  onOpenMobileTicket,
}) => {
  const selectedSymbol = useAurelStore((s) => s.selectedSymbol);
  const setSelectedSymbol = useAurelStore((s) => s.setSelectedSymbol);
  const availableBalance = useAurelStore((s) => s.availableBalance);
  const setSettingsOpen = useAurelStore((s) => s.setSettingsOpen);
  const exitTerminal = useAurelStore((s) => s.exitTerminal);

  const quote = useAssetQuote(selectedSymbol);
  const positive = quote.changePercent >= 0;

  return (
    <header className="h-14 shrink-0 border-b border-darkBorder bg-charcoalGreen px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-4">
      {/* Left: Logo + Status + Asset Selector */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
        <button
          type="button"
          onClick={exitTerminal}
          title="Return to AUREL overview"
          className="focus:outline-none shrink-0"
        >
          <AurelLogo variant="light" size="sm" />
        </button>

        <div className="hidden xl:inline-flex items-center gap-1.5 px-2 py-1 rounded-terminal bg-graphite border border-darkBorder text-[10px] uppercase tracking-[0.14em] text-terminalMuted shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-terminalBuy" />
          Simulated Market
        </div>

        <div className="h-5 w-[1px] bg-darkBorder hidden sm:block shrink-0" />

        <AssetSelector
          selectedSymbol={selectedSymbol}
          onSelect={setSelectedSymbol}
        />

        {/* Compact mobile price */}
        <div className="flex md:hidden flex-col leading-tight min-w-0">
          <span className="tabular-nums-mono text-xs font-medium text-terminalText truncate">
            {formatPrice(quote.price, selectedSymbol)}
          </span>
          <span
            className={`tabular-nums-mono text-[10px] ${
              positive ? 'text-terminalBuy' : 'text-terminalSell'
            }`}
          >
            {formatPercent(quote.changePercent)}
          </span>
        </div>
      </div>

      {/* Right: Balance + Controls */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Account Balance */}
        <div className="hidden sm:flex flex-col items-end leading-tight px-3 py-1 rounded-terminal bg-graphite border border-darkBorder">
          <span className="text-[9px] uppercase tracking-[0.16em] text-terminalMuted">
            Available Balance
          </span>
          <span className="tabular-nums-mono text-xs font-medium text-terminalText mt-0.5">
            {formatCurrency(availableBalance)}
          </span>
        </div>

        {/* Tablet ticket trigger (between 768 and 1024) */}
        {onOpenMobileTicket && (
          <button
            type="button"
            onClick={onOpenMobileTicket}
            className="hidden md:inline-flex lg:hidden h-9 px-3 rounded-terminal bg-forest text-white text-xs font-medium items-center gap-1.5 hover:bg-forest/90 transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Trade
          </button>
        )}

        {/* Settings */}
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          title="Session Settings"
          aria-label="Open settings"
          className="w-9 h-9 inline-flex items-center justify-center rounded-terminal border border-darkBorder bg-graphite text-terminalMuted hover:text-terminalText hover:border-sage/50 transition-colors"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* Fullscreen */}
        <button
          type="button"
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'Enter Fullscreen'}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          className="hidden sm:inline-flex w-9 h-9 items-center justify-center rounded-terminal border border-darkBorder bg-graphite text-terminalMuted hover:text-terminalText hover:border-sage/50 transition-colors"
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4" />
          ) : (
            <Maximize2 className="w-4 h-4" />
          )}
        </button>

        {/* Exit terminal */}
        <button
          type="button"
          onClick={exitTerminal}
          title="Exit to Landing Page"
          className="h-9 px-2.5 sm:px-3 inline-flex items-center gap-1.5 rounded-terminal border border-darkBorder bg-graphite text-xs text-terminalMuted hover:text-terminalText hover:border-sage/50 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Exit</span>
        </button>
      </div>
    </header>
  );
};
