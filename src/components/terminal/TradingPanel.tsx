import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  Plus,
} from 'lucide-react';
import {
  formatCurrency,
  formatPercent,
  formatPrice,
  getAsset,
} from '../../engine/assets';
import { useAssetQuote } from '../../hooks/useMarketQuotes';
import { useAurelStore } from '../../store/useAurelStore';
import type {
  TradeDirection,
  TradeDurationSeconds,
} from '../../types/trading';
import { TradeCountdown } from './TradeCountdown';

const AMOUNT_PRESETS = [10, 25, 50, 100];
const DURATION_OPTIONS: { value: TradeDurationSeconds; label: string }[] = [
  { value: 30, label: '30s' },
  { value: 60, label: '60s' },
  { value: 120, label: '2m' },
  { value: 300, label: '5m' },
];

interface TradingPanelProps {
  onTradePlaced?: () => void;
  className?: string;
}

export const TradingPanel: React.FC<TradingPanelProps> = ({
  onTradePlaced,
  className = '',
}) => {
  const selectedSymbol = useAurelStore((s) => s.selectedSymbol);
  const setSelectedSymbol = useAurelStore((s) => s.setSelectedSymbol);
  const availableBalance = useAurelStore((s) => s.availableBalance);
  const activeTrades = useAurelStore((s) => s.activeTrades);
  const payoutPercent = useAurelStore((s) => s.settings.payoutPercent);
  const density = useAurelStore((s) => s.settings.density);
  const placeTrade = useAurelStore((s) => s.placeTrade);

  const quote = useAssetQuote(selectedSymbol);
  const asset = getAsset(selectedSymbol);

  const [amountText, setAmountText] = useState('50');
  const [duration, setDuration] = useState<TradeDurationSeconds>(60);
  const [submittingDir, setSubmittingDir] = useState<TradeDirection | null>(null);
  const [inlineError, setInlineError] = useState<string | null>(null);

  const numericAmount = Number(amountText);
  const isAmountValid = Number.isFinite(numericAmount) && numericAmount >= 1;
  const isInsufficient = isAmountValid && numericAmount > availableBalance;
  const canExecute = isAmountValid && !isInsufficient && submittingDir === null;

  const potentialProfit = isAmountValid
    ? Number((numericAmount * (payoutPercent / 100)).toFixed(2))
    : 0;
  const potentialReturn = isAmountValid
    ? Number((numericAmount + potentialProfit).toFixed(2))
    : 0;

  const adjustAmount = (delta: number) => {
    setInlineError(null);
    const current = Number.isFinite(numericAmount) ? numericAmount : 0;
    const next = Math.max(1, Math.round((current + delta) * 100) / 100);
    setAmountText(String(next));
  };

  const handleExecute = (direction: TradeDirection) => {
    setInlineError(null);
    if (!isAmountValid) {
      setInlineError('Enter a valid amount of at least $1.00.');
      return;
    }
    if (isInsufficient) {
      setInlineError('Insufficient available balance for this position.');
      return;
    }

    setSubmittingDir(direction);
    window.setTimeout(() => {
      const result = placeTrade({
        symbol: selectedSymbol,
        direction,
        amount: numericAmount,
        durationSeconds: duration,
      });
      setSubmittingDir(null);
      if (!result.ok) {
        setInlineError(result.error ?? 'Could not execute simulated trade.');
      } else {
        onTradePlaced?.();
      }
    }, 120);
  };

  const positive = quote.changePercent >= 0;
  const pad = density === 'compact' ? 'p-3' : 'p-4';

  return (
    <aside
      aria-label="Trade execution panel"
      className={`flex flex-col bg-charcoalGreen text-terminalText h-full overflow-y-auto terminal-scroll ${className}`}
    >
      {/* Instrument header */}
      <div className={`${pad} border-b border-darkBorder`}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-terminalMuted">
              Simulated Order Ticket
            </p>
            <h2 className="mt-0.5 text-sm font-medium text-terminalText">
              {asset.symbol}
            </h2>
            <p className="text-[11px] text-terminalMuted">{asset.name}</p>
          </div>
          <div className="text-right">
            <p className="tabular-nums-mono text-sm font-medium text-terminalText">
              {formatPrice(quote.price, selectedSymbol)}
            </p>
            <p
              className={`tabular-nums-mono text-[11px] mt-0.5 ${
                positive ? 'text-terminalBuy' : 'text-terminalSell'
              }`}
            >
              {positive ? '▲' : '▼'} {formatPercent(quote.changePercent)}
            </p>
          </div>
        </div>
      </div>

      {/* Trade Controls */}
      <div className={`${pad} space-y-4 border-b border-darkBorder`}>
        {/* Trade Amount */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="aurel-trade-amount" className="text-terminalMuted">
              Trade Amount (USD)
            </label>
            <span className="tabular-nums-mono text-[11px] text-terminalMuted">
              Avail: {formatCurrency(availableBalance)}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => adjustAmount(-10)}
              aria-label="Decrease trade amount"
              className="w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-terminal border border-darkBorder bg-graphite text-terminalMuted hover:text-terminalText hover:border-sage/40 transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-terminalMuted">
                $
              </span>
              <input
                id="aurel-trade-amount"
                type="number"
                min={1}
                step="any"
                value={amountText}
                onChange={(e) => {
                  setInlineError(null);
                  setAmountText(e.target.value);
                }}
                className="w-full h-9 pl-7 pr-3 rounded-terminal border border-darkBorder bg-graphite tabular-nums-mono text-sm text-terminalText focus:outline-none focus:border-sage/60"
              />
            </div>
            <button
              type="button"
              onClick={() => adjustAmount(10)}
              aria-label="Increase trade amount"
              className="w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-terminal border border-darkBorder bg-graphite text-terminalMuted hover:text-terminalText hover:border-sage/40 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Preset amounts */}
          <div className="grid grid-cols-4 gap-1.5">
            {AMOUNT_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setInlineError(null);
                  setAmountText(String(preset));
                }}
                className={`h-8 rounded-terminal border text-xs tabular-nums-mono transition-colors ${
                  numericAmount === preset
                    ? 'border-sage/60 bg-graphite text-terminalText font-medium'
                    : 'border-darkBorder bg-graphite/50 text-terminalMuted hover:text-terminalText'
                }`}
              >
                ${preset}
              </button>
            ))}
          </div>
        </div>

        {/* Trade Duration */}
        <div className="space-y-2">
          <p className="text-xs text-terminalMuted">Duration</p>
          <div className="grid grid-cols-4 gap-1.5">
            {DURATION_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDuration(opt.value)}
                className={`h-8 rounded-terminal border text-xs tabular-nums-mono transition-colors ${
                  duration === opt.value
                    ? 'border-sage/60 bg-graphite text-terminalText font-medium'
                    : 'border-darkBorder bg-graphite/50 text-terminalMuted hover:text-terminalText'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Payout Summary */}
        <div className="rounded-terminal border border-darkBorder bg-graphite p-3 space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-terminalMuted">Demo Payout Rate</span>
            <span className="tabular-nums-mono text-terminalText font-medium">
              {payoutPercent}%
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-terminalMuted">Potential Profit</span>
            <span className="tabular-nums-mono text-terminalBuy font-medium">
              +{formatCurrency(potentialProfit)}
            </span>
          </div>
          <div className="flex items-center justify-between pt-1.5 border-t border-darkBorder/70">
            <span className="text-terminalMuted">Potential Return</span>
            <span className="tabular-nums-mono text-terminalText">
              {formatCurrency(potentialReturn)}
            </span>
          </div>
        </div>

        {/* Inline validation error */}
        {(inlineError || isInsufficient || !isAmountValid) && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-terminal border border-terminalSell/40 bg-terminalSell/10 px-3 py-2 text-[11px] text-terminalSell"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>
              {inlineError ??
                (isInsufficient
                  ? 'Amount exceeds available local balance.'
                  : 'Enter a valid trade amount of at least $1.00.')}
            </span>
          </div>
        )}

        {/* Execution Buttons */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            disabled={!canExecute}
            onClick={() => handleExecute('BUY')}
            className="h-11 rounded-terminal bg-botanical text-white text-xs font-medium tracking-[0.12em] uppercase inline-flex items-center justify-center gap-1.5 hover:bg-botanical/90 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <ArrowUpRight className="w-4 h-4" />
            {submittingDir === 'BUY' ? 'Placing...' : 'Buy'}
          </button>
          <button
            type="button"
            disabled={!canExecute}
            onClick={() => handleExecute('SELL')}
            className="h-11 rounded-terminal bg-brick text-white text-xs font-medium tracking-[0.12em] uppercase inline-flex items-center justify-center gap-1.5 hover:bg-brick/90 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <ArrowDownRight className="w-4 h-4" />
            {submittingDir === 'SELL' ? 'Placing...' : 'Sell'}
          </button>
        </div>

        <p className="text-[10px] text-terminalMuted/80 leading-relaxed">
          Simulated local execution. Entry price is locked on click and settled automatically
          at expiration against the simulated feed.
        </p>
      </div>

      {/* Active Trades Section */}
      <div className={`${pad} flex-1 space-y-2.5`}>
        <div className="flex items-center justify-between">
          <p className="text-[10px] uppercase tracking-[0.16em] text-terminalMuted">
            Active Positions
          </p>
          <span className="tabular-nums-mono text-[11px] px-1.5 py-0.5 rounded bg-graphite border border-darkBorder text-terminalText">
            {activeTrades.length}
          </span>
        </div>

        {activeTrades.length === 0 ? (
          <div className="rounded-terminal border border-dashed border-darkBorder bg-graphite/40 p-4 text-center">
            <p className="text-xs text-terminalMuted">No open simulated positions.</p>
            <p className="mt-1 text-[11px] text-terminalMuted/70">
              Select Buy or Sell above to place a position.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {activeTrades.map((trade) => (
              <TradeCountdown
                key={trade.id}
                trade={trade}
                onSelectSymbol={setSelectedSymbol}
                compact
              />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
