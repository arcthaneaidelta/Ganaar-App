import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, X } from 'lucide-react';
import { TIMEFRAMES, formatCurrency } from '../../engine/assets';
import { useAurelStore } from '../../store/useAurelStore';
import type { ChartType, DensityMode, Timeframe } from '../../types/trading';

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  embedded?: boolean;
}

const ToggleRow: React.FC<{
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}> = ({ label, description, checked, onChange }) => (
  <div className="flex items-center justify-between gap-4 py-2">
    <div>
      <p className="text-xs font-medium text-terminalText">{label}</p>
      {description && (
        <p className="text-[11px] text-terminalMuted mt-0.5">{description}</p>
      )}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative w-10 h-5 rounded-full transition-colors shrink-0 ${
        checked ? 'bg-forest' : 'bg-graphite border border-darkBorder'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-terminalText transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  </div>
);

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  open,
  onClose,
  embedded = false,
}) => {
  const settings = useAurelStore((s) => s.settings);
  const availableBalance = useAurelStore((s) => s.availableBalance);
  const updateSettings = useAurelStore((s) => s.updateSettings);
  const setStartingBalance = useAurelStore((s) => s.setStartingBalance);
  const resetAccountBalance = useAurelStore((s) => s.resetAccountBalance);
  const resetSession = useAurelStore((s) => s.resetSession);
  const resetMarketData = useAurelStore((s) => s.resetMarketData);
  const restoreDefaults = useAurelStore((s) => s.restoreDefaults);
  const openConfirmation = useAurelStore((s) => s.openConfirmation);

  const [balanceInput, setBalanceInput] = useState(String(settings.startingBalance));

  useEffect(() => {
    setBalanceInput(String(settings.startingBalance));
  }, [settings.startingBalance]);

  useEffect(() => {
    if (!open || embedded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, embedded, onClose]);

  const handleApplyBalance = () => {
    const num = Number(balanceInput);
    if (!Number.isFinite(num) || num < 100) return;
    setStartingBalance(num);
  };

  const content = (
    <div className="flex flex-col h-full bg-charcoalGreen text-terminalText">
      {!embedded && (
        <div className="px-5 py-4 border-b border-darkBorder flex items-center justify-between shrink-0">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-terminalMuted">
              Local Configuration
            </p>
            <h2 className="mt-0.5 text-sm font-medium text-terminalText">
              Session Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="w-8 h-8 inline-flex items-center justify-center rounded-terminal text-terminalMuted hover:text-terminalText hover:bg-terminalHover transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto terminal-scroll p-5 space-y-6">
        {/* Account Settings */}
        <section className="space-y-3 pb-5 border-b border-darkBorder">
          <p className="text-[10px] uppercase tracking-[0.18em] text-sage font-medium">
            Account Settings
          </p>

          <div className="rounded-terminal border border-darkBorder bg-graphite p-3 flex items-center justify-between">
            <span className="text-xs text-terminalMuted">Current Available Balance</span>
            <span className="tabular-nums-mono text-sm font-medium text-terminalText">
              {formatCurrency(availableBalance)}
            </span>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="aurel-starting-balance"
              className="text-xs text-terminalMuted"
            >
              Starting Mock Balance (USD)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="aurel-starting-balance"
                type="number"
                min={100}
                step={500}
                value={balanceInput}
                onChange={(e) => setBalanceInput(e.target.value)}
                className="flex-1 h-9 px-3 rounded-terminal border border-darkBorder bg-graphite tabular-nums-mono text-xs text-terminalText focus:outline-none focus:border-sage/60"
              />
              <button
                type="button"
                onClick={handleApplyBalance}
                className="h-9 px-3.5 rounded-terminal bg-forest text-white text-xs font-medium hover:bg-forest/90 transition-colors"
              >
                Apply
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {[5000, 10000, 25000, 100000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setStartingBalance(v)}
                  className={`h-7 rounded-terminal border text-[11px] tabular-nums-mono transition-colors ${
                    settings.startingBalance === v
                      ? 'border-sage/60 bg-graphite text-terminalText'
                      : 'border-darkBorder text-terminalMuted hover:text-terminalText'
                  }`}
                >
                  ${v / 1000}k
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-terminalMuted">Demo Payout Rate</span>
              <span className="tabular-nums-mono text-terminalText">
                {settings.payoutPercent}%
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[75, 80, 85, 90].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => updateSettings({ payoutPercent: pct })}
                  className={`h-7 rounded-terminal border text-[11px] tabular-nums-mono transition-colors ${
                    settings.payoutPercent === pct
                      ? 'border-sage/60 bg-graphite text-terminalText'
                      : 'border-darkBorder text-terminalMuted hover:text-terminalText'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              type="button"
              onClick={() =>
                openConfirmation({
                  title: 'Reset account balance?',
                  description:
                    'Your active trades and history will be cleared and your balance restored to the configured starting amount.',
                  confirmLabel: 'Reset Account',
                  destructive: true,
                  onConfirm: resetAccountBalance,
                })
              }
              className="h-8 rounded-terminal border border-darkBorder bg-graphite text-xs text-terminalMuted hover:text-terminalText hover:border-sage/40 transition-colors"
            >
              Reset Account
            </button>
            <button
              type="button"
              onClick={() =>
                openConfirmation({
                  title: 'Reset trading session?',
                  description:
                    'This clears all open positions and completed trades while preserving your settings.',
                  confirmLabel: 'Reset Session',
                  destructive: true,
                  onConfirm: resetSession,
                })
              }
              className="h-8 rounded-terminal border border-darkBorder bg-graphite text-xs text-terminalMuted hover:text-terminalSell hover:border-terminalSell/40 transition-colors"
            >
              Reset Session
            </button>
          </div>
        </section>

        {/* Chart Settings */}
        <section className="space-y-3 pb-5 border-b border-darkBorder">
          <p className="text-[10px] uppercase tracking-[0.18em] text-sage font-medium">
            Chart Settings
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="text-[11px] text-terminalMuted">Default Timeframe</label>
              <select
                value={settings.defaultTimeframe}
                onChange={(e) =>
                  updateSettings({ defaultTimeframe: e.target.value as Timeframe })
                }
                className="w-full h-8 px-2.5 rounded-terminal border border-darkBorder bg-graphite text-xs text-terminalText"
              >
                {TIMEFRAMES.map((tf) => (
                  <option key={tf} value={tf}>
                    {tf}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-terminalMuted">Default Chart Type</label>
              <select
                value={settings.defaultChartType}
                onChange={(e) =>
                  updateSettings({ defaultChartType: e.target.value as ChartType })
                }
                className="w-full h-8 px-2.5 rounded-terminal border border-darkBorder bg-graphite text-xs text-terminalText"
              >
                <option value="candlestick">Candlestick</option>
                <option value="line">Line</option>
                <option value="area">Area</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-darkBorder/60">
            <ToggleRow
              label="Grid Lines"
              checked={settings.showGrid}
              onChange={(v) => updateSettings({ showGrid: v })}
            />
            <ToggleRow
              label="Volume Histogram"
              checked={settings.showVolume}
              onChange={(v) => updateSettings({ showVolume: v })}
            />
            <ToggleRow
              label="Crosshair Inspection"
              checked={settings.showCrosshair}
              onChange={(v) => updateSettings({ showCrosshair: v })}
            />
            <ToggleRow
              label="Moving Average (SMA 20)"
              checked={settings.indicators.sma}
              onChange={(v) =>
                updateSettings({
                  indicators: { ...settings.indicators, sma: v },
                })
              }
            />
            <ToggleRow
              label="Exponential MA (EMA 14)"
              checked={settings.indicators.ema}
              onChange={(v) =>
                updateSettings({
                  indicators: { ...settings.indicators, ema: v },
                })
              }
            />
            <ToggleRow
              label="Bollinger Bands (20, 2)"
              checked={settings.indicators.bollinger}
              onChange={(v) =>
                updateSettings({
                  indicators: { ...settings.indicators, bollinger: v },
                })
              }
            />
          </div>
        </section>

        {/* Interface Settings */}
        <section className="space-y-3 pb-5 border-b border-darkBorder">
          <p className="text-[10px] uppercase tracking-[0.18em] text-sage font-medium">
            Interface Settings
          </p>

          <div className="space-y-1.5">
            <p className="text-xs text-terminalMuted">Workspace Density</p>
            <div className="grid grid-cols-2 gap-1.5">
              {(['comfortable', 'compact'] as DensityMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateSettings({ density: mode })}
                  className={`h-8 rounded-terminal border text-xs capitalize transition-colors ${
                    settings.density === mode
                      ? 'border-sage/60 bg-graphite text-terminalText font-medium'
                      : 'border-darkBorder text-terminalMuted hover:text-terminalText'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-darkBorder/60">
            <ToggleRow
              label="Subtle Sound Effects"
              description="Audio cue on order placement and settlement"
              checked={settings.soundEffects}
              onChange={(v) => updateSettings({ soundEffects: v })}
            />
            <ToggleRow
              label="Reduced Motion"
              description="Minimize 3D motion and UI transitions"
              checked={settings.reducedMotion}
              onChange={(v) => updateSettings({ reducedMotion: v })}
            />
          </div>
        </section>

        {/* Data Settings */}
        <section className="space-y-2.5">
          <p className="text-[10px] uppercase tracking-[0.18em] text-sage font-medium">
            Local Data Management
          </p>
          <button
            type="button"
            onClick={() =>
              openConfirmation({
                title: 'Reset simulated market feed?',
                description:
                  'Historical candles and simulated price paths will be regenerated from fresh seeds.',
                confirmLabel: 'Regenerate Feed',
                onConfirm: resetMarketData,
              })
            }
            className="w-full h-9 px-3 rounded-terminal border border-darkBorder bg-graphite text-xs text-terminalMuted hover:text-terminalText hover:border-sage/40 inline-flex items-center justify-between transition-colors"
          >
            <span>Reset Simulated Market Data</span>
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() =>
              openConfirmation({
                title: 'Restore default configuration?',
                description:
                  'This restores all preferences, $10,000 starting balance, and initial demonstration trades.',
                confirmLabel: 'Restore Defaults',
                destructive: true,
                onConfirm: restoreDefaults,
              })
            }
            className="w-full h-9 px-3 rounded-terminal border border-terminalSell/30 bg-terminalSell/10 text-xs text-terminalSell hover:bg-terminalSell/15 inline-flex items-center justify-between transition-colors"
          >
            <span>Restore Default Configuration</span>
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </section>
      </div>
    </div>
  );

  if (embedded) return content;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[80] bg-black/55 backdrop-blur-[2px] flex justify-end"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full border-l border-darkBorder shadow-terminal"
          >
            {content}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
