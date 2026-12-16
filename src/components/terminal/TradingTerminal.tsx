import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  BarChart3,
  Clock,
  History,
  LayoutGrid,
  Settings,
  X,
} from 'lucide-react';
import {
  ASSETS,
  ASSET_CATEGORIES,
  formatCurrency,
  formatPercent,
  formatPrice,
} from '../../engine/assets';
import { useMarketQuotes } from '../../hooks/useMarketQuotes';
import { useAurelStore } from '../../store/useAurelStore';
import type { AssetCategory, TerminalTab } from '../../types/trading';
import { AccountBalance } from './AccountBalance';
import { CandlestickChart, type ChartZoomControls } from './CandlestickChart';
import { ChartToolbar } from './ChartToolbar';
import { SessionHistory } from './SessionHistory';
import { SettingsDrawer } from './SettingsDrawer';
import { TerminalHeader } from './TerminalHeader';
import { TradeCountdown } from './TradeCountdown';
import { TradingPanel } from './TradingPanel';

type BottomDockTab = 'positions' | 'history' | 'stats';

const MarketsDirectory: React.FC<{ onPickAsset: (symbol: string) => void }> = ({
  onPickAsset,
}) => {
  const quotes = useMarketQuotes();
  const [cat, setCat] = useState<'All' | AssetCategory>('All');
  const [query, setQuery] = useState('');

  const items = ASSETS.filter((a) => {
    if (cat !== 'All' && a.category !== cat) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      a.symbol.toLowerCase().includes(q) || a.name.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex-1 overflow-y-auto terminal-scroll p-4 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-sage">
            Simulated Instruments
          </p>
          <h2 className="mt-0.5 text-lg font-medium text-terminalText">
            Markets Directory
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search markets..."
            className="h-8 px-3 rounded-terminal border border-darkBorder bg-charcoalGreen text-xs text-terminalText placeholder:text-terminalMuted/70 focus:outline-none focus:border-sage/50"
          />
          <div className="flex items-center gap-1">
            {(['All', ...ASSET_CATEGORIES] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`h-8 px-2.5 rounded-terminal text-xs transition-colors ${
                  cat === c
                    ? 'bg-charcoalGreen text-terminalText border border-sage/40'
                    : 'text-terminalMuted hover:text-terminalText'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {items.map((asset) => {
          const q = quotes[asset.symbol];
          const pos = (q?.changePercent ?? 0) >= 0;
          return (
            <button
              key={asset.symbol}
              type="button"
              onClick={() => onPickAsset(asset.symbol)}
              className="text-left rounded-terminal border border-darkBorder bg-charcoalGreen/70 hover:bg-charcoalGreen hover:border-sage/50 p-4 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-terminalText">
                    {asset.symbol}
                  </p>
                  <p className="text-[11px] text-terminalMuted">{asset.name}</p>
                </div>
                <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-graphite border border-darkBorder text-terminalMuted">
                  {asset.category}
                </span>
              </div>
              {q && (
                <div className="mt-4 pt-3 border-t border-darkBorder/60 flex items-baseline justify-between">
                  <span className="tabular-nums-mono text-base font-medium text-terminalText">
                    {formatPrice(q.price, asset.symbol)}
                  </span>
                  <span
                    className={`tabular-nums-mono text-xs font-medium ${
                      pos ? 'text-terminalBuy' : 'text-terminalSell'
                    }`}
                  >
                    {pos ? '▲' : '▼'} {formatPercent(q.changePercent)}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const TradingTerminal: React.FC = () => {
  const selectedSymbol = useAurelStore((s) => s.selectedSymbol);
  const setSelectedSymbol = useAurelStore((s) => s.setSelectedSymbol);
  const timeframe = useAurelStore((s) => s.timeframe);
  const setTimeframe = useAurelStore((s) => s.setTimeframe);
  const chartType = useAurelStore((s) => s.chartType);
  const setChartType = useAurelStore((s) => s.setChartType);
  const settings = useAurelStore((s) => s.settings);
  const toggleIndicator = useAurelStore((s) => s.toggleIndicator);
  const activeTrades = useAurelStore((s) => s.activeTrades);
  const completedTrades = useAurelStore((s) => s.completedTrades);
  const activeTab = useAurelStore((s) => s.activeTab);
  const setActiveTab = useAurelStore((s) => s.setActiveTab);
  const settingsOpen = useAurelStore((s) => s.settingsOpen);
  const setSettingsOpen = useAurelStore((s) => s.setSettingsOpen);

  const [bottomTab, setBottomTab] = useState<BottomDockTab>('positions');
  const [chartFullscreen, setChartFullscreen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [tabletTicketOpen, setTabletTicketOpen] = useState(false);

  const chartControlsRef = useRef<ChartZoomControls | null>(null);

  const handleControlsReady = useCallback((controls: ChartZoomControls) => {
    chartControlsRef.current = controls;
  }, []);

  const toggleBrowserFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (chartFullscreen) setChartFullscreen(false);
        if (tabletTicketOpen) setTabletTicketOpen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [chartFullscreen, tabletTicketOpen]);

  const navItems: { id: TerminalTab; label: string; Icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'workspace', label: 'Workspace', Icon: BarChart3 },
    { id: 'markets', label: 'Markets', Icon: LayoutGrid },
    { id: 'active', label: 'Active', Icon: Clock, badge: activeTrades.length },
    { id: 'history', label: 'History', Icon: History },
    { id: 'settings', label: 'Settings', Icon: Settings },
  ];

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-graphite text-terminalText overflow-hidden">
      {/* Top Terminal Navigation */}
      <TerminalHeader
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleBrowserFullscreen}
        onOpenMobileTicket={() => setTabletTicketOpen(true)}
      />

      {/* Main Desktop / Tablet / Mobile Body */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Navigation Rail (Desktop & Laptop >= 1024px) */}
        <nav
          aria-label="Terminal sections"
          className="hidden lg:flex flex-col justify-between w-14 2xl:w-44 shrink-0 border-r border-darkBorder bg-charcoalGreen/80 py-3 px-1.5 2xl:px-2.5"
        >
          <div className="space-y-1">
            {navItems.map(({ id, label, Icon, badge }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  title={label}
                  className={`w-full h-10 px-2.5 rounded-terminal flex items-center justify-center 2xl:justify-between gap-2.5 text-xs transition-colors ${
                    active
                      ? 'bg-graphite text-terminalText border border-darkBorder font-medium'
                      : 'text-terminalMuted hover:text-terminalText hover:bg-terminalHover/60'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-sage' : ''}`} />
                    <span className="hidden 2xl:inline">{label}</span>
                  </span>
                  {badge !== undefined && badge > 0 && (
                    <span className="hidden 2xl:inline tabular-nums-mono text-[10px] px-1.5 py-0.5 rounded bg-forest/40 text-terminalText">
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="hidden 2xl:block px-2 pt-3 border-t border-darkBorder text-[10px] text-terminalMuted/80 space-y-1">
            <p className="uppercase tracking-[0.16em] text-sage/80">Local Session</p>
            <p>Simulated demonstration feed active.</p>
          </div>
        </nav>

        {/* Center Content Area */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          {activeTab === 'workspace' && (
            <>
              {/* Desktop & Tablet Workspace */}
              <div className="hidden md:flex flex-1 min-h-0 overflow-hidden">
                {/* Chart + Bottom Dock Column */}
                <div className="flex-1 flex flex-col min-w-0 min-h-0">
                  {/* Chart Container (supports expanded fullscreen chart mode) */}
                  <div
                    className={
                      chartFullscreen
                        ? 'fixed inset-0 z-[75] flex flex-col bg-graphite'
                        : 'flex-1 flex flex-col min-h-[300px]'
                    }
                  >
                    <ChartToolbar
                      timeframe={timeframe}
                      onTimeframeChange={setTimeframe}
                      chartType={chartType}
                      onChartTypeChange={setChartType}
                      indicators={settings.indicators}
                      onToggleIndicator={toggleIndicator}
                      onZoomIn={() => chartControlsRef.current?.zoomIn()}
                      onZoomOut={() => chartControlsRef.current?.zoomOut()}
                      onResetChart={() => chartControlsRef.current?.reset()}
                      chartFullscreen={chartFullscreen}
                      onToggleChartFullscreen={() => setChartFullscreen((v) => !v)}
                    />
                    <div className="flex-1 min-h-0">
                      <CandlestickChart
                        symbol={selectedSymbol}
                        timeframe={timeframe}
                        chartType={chartType}
                        showGrid={settings.showGrid}
                        showVolume={settings.showVolume}
                        showCrosshair={settings.showCrosshair}
                        indicators={settings.indicators}
                        activeTrades={activeTrades}
                        onControlsReady={handleControlsReady}
                      />
                    </div>
                  </div>

                  {/* Bottom Workspace Dock */}
                  {!chartFullscreen && (
                    <section
                      aria-label="Positions and history"
                      className="h-[220px] xl:h-[240px] shrink-0 border-t border-darkBorder bg-charcoalGreen/60 flex flex-col min-h-0"
                    >
                      <div className="h-9 px-3 border-b border-darkBorder flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-1">
                          {(
                            [
                              {
                                id: 'positions',
                                label: `Open Positions (${activeTrades.length})`,
                              },
                              {
                                id: 'history',
                                label: `Completed Trades (${completedTrades.length})`,
                              },
                              { id: 'stats', label: 'Session Statistics' },
                            ] as const
                          ).map((tab) => (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setBottomTab(tab.id)}
                              className={`h-7 px-3 rounded-[3px] text-[11px] font-medium transition-colors ${
                                bottomTab === tab.id
                                  ? 'bg-graphite text-terminalText border border-darkBorder'
                                  : 'text-terminalMuted hover:text-terminalText'
                              }`}
                            >
                              {tab.label}
                            </button>
                          ))}
                        </div>
                        <span className="hidden xl:inline text-[10px] uppercase tracking-[0.14em] text-terminalMuted">
                          Local Reconciled Ledger
                        </span>
                      </div>

                      <div className="flex-1 min-h-0 overflow-auto terminal-scroll">
                        {bottomTab === 'positions' && (
                          <div className="p-3">
                            {activeTrades.length === 0 ? (
                              <div className="py-8 text-center text-xs text-terminalMuted">
                                No active simulated positions. Place a Buy or Sell order from
                                the right trading panel to track live countdowns here.
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                                {activeTrades.map((trade) => (
                                  <TradeCountdown
                                    key={trade.id}
                                    trade={trade}
                                    onSelectSymbol={setSelectedSymbol}
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                        {bottomTab === 'history' && <SessionHistory compact />}
                        {bottomTab === 'stats' && <AccountBalance compact />}
                      </div>
                    </section>
                  )}
                </div>

                {/* Fixed Right Trading Panel on Desktop (>= 1024px) */}
                <div className="hidden lg:block w-[300px] xl:w-[324px] shrink-0 border-l border-darkBorder">
                  <TradingPanel />
                </div>
              </div>

              {/* Deliberately Redesigned Mobile Workspace (< 768px) */}
              <div className="flex md:hidden flex-1 flex-col overflow-y-auto terminal-scroll pb-16">
                <ChartToolbar
                  timeframe={timeframe}
                  onTimeframeChange={setTimeframe}
                  chartType={chartType}
                  onChartTypeChange={setChartType}
                  indicators={settings.indicators}
                  onToggleIndicator={toggleIndicator}
                  onZoomIn={() => chartControlsRef.current?.zoomIn()}
                  onZoomOut={() => chartControlsRef.current?.zoomOut()}
                  onResetChart={() => chartControlsRef.current?.reset()}
                  chartFullscreen={chartFullscreen}
                  onToggleChartFullscreen={() => setChartFullscreen((v) => !v)}
                />
                <div className="h-[310px] shrink-0 border-b border-darkBorder">
                  <CandlestickChart
                    symbol={selectedSymbol}
                    timeframe={timeframe}
                    chartType={chartType}
                    showGrid={settings.showGrid}
                    showVolume={settings.showVolume}
                    showCrosshair={settings.showCrosshair}
                    indicators={settings.indicators}
                    activeTrades={activeTrades}
                    height={310}
                    onControlsReady={handleControlsReady}
                  />
                </div>
                <TradingPanel />
              </div>
            </>
          )}

          {activeTab === 'markets' && (
            <MarketsDirectory
              onPickAsset={(sym) => {
                setSelectedSymbol(sym);
                setActiveTab('workspace');
              }}
            />
          )}

          {activeTab === 'active' && (
            <div className="flex-1 overflow-y-auto terminal-scroll p-4 sm:p-6 pb-20 md:pb-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-sage">
                    Live Countdowns
                  </p>
                  <h2 className="mt-0.5 text-lg font-medium text-terminalText">
                    Active Simulated Positions ({activeTrades.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('workspace')}
                  className="h-9 px-3.5 rounded-terminal border border-darkBorder bg-charcoalGreen text-xs text-terminalText hover:border-sage/50 transition-colors"
                >
                  Back to Chart
                </button>
              </div>
              {activeTrades.length === 0 ? (
                <div className="rounded-terminal border border-dashed border-darkBorder bg-charcoalGreen/40 p-10 text-center">
                  <Activity className="w-5 h-5 text-terminalMuted mx-auto mb-2" />
                  <p className="text-sm text-terminalText">No active positions</p>
                  <p className="mt-1 text-xs text-terminalMuted">
                    Return to the chart workspace to execute a simulated Buy or Sell position.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {activeTrades.map((trade) => (
                    <TradeCountdown
                      key={trade.id}
                      trade={trade}
                      onSelectSymbol={(sym) => {
                        setSelectedSymbol(sym);
                        setActiveTab('workspace');
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="flex-1 flex flex-col min-h-0 overflow-y-auto terminal-scroll pb-16 md:pb-0">
              <div className="border-b border-darkBorder bg-charcoalGreen/40 shrink-0">
                <AccountBalance />
              </div>
              <div className="flex-1 min-h-[320px]">
                <SessionHistory />
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="flex-1 min-h-0 overflow-hidden pb-14 md:pb-0 max-w-2xl">
              <SettingsDrawer open embedded onClose={() => setActiveTab('workspace')} />
            </div>
          )}
        </main>
      </div>

      {/* Tablet Slide-Over Trading Panel Drawer (768px - 1023px) */}
      {tabletTicketOpen && (
        <div
          className="fixed inset-0 z-[78] hidden md:flex lg:hidden justify-end bg-black/55 backdrop-blur-[2px]"
          onClick={() => setTabletTicketOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-[340px] h-full border-l border-darkBorder bg-charcoalGreen shadow-terminal flex flex-col"
          >
            <div className="px-4 py-3 border-b border-darkBorder flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-[0.14em] text-terminalMuted">
                Order Execution
              </span>
              <button
                type="button"
                onClick={() => setTabletTicketOpen(false)}
                aria-label="Close trading drawer"
                className="p-1 text-terminalMuted hover:text-terminalText"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <TradingPanel onTradePlaced={() => setTabletTicketOpen(false)} />
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (< 768px, >=44px touch targets) */}
      <nav
        aria-label="Mobile terminal navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 border-t border-darkBorder bg-charcoalGreen grid grid-cols-4"
      >
        {(
          [
            { id: 'workspace', label: 'Chart', Icon: BarChart3 },
            { id: 'active', label: 'Active', Icon: Clock, count: activeTrades.length },
            { id: 'history', label: 'History', Icon: History },
            { id: 'settings', label: 'Settings', Icon: Settings },
          ] as {
            id: TerminalTab;
            label: string;
            Icon: React.FC<{ className?: string }>;
            count?: number;
          }[]
        ).map(({ id, label, Icon, count }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[10px] transition-colors ${
                active ? 'text-terminalText font-medium' : 'text-terminalMuted'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-sage' : ''}`} />
              <span>{label}</span>
              {count !== undefined && count > 0 && (
                <span className="absolute top-1.5 right-4 min-w-[16px] h-4 px-1 rounded-full bg-forest text-white text-[9px] tabular-nums-mono inline-flex items-center justify-center">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Slide-Over Settings Drawer */}
      <SettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
};
