import React from 'react';
import { ArrowDownRight, ArrowUpRight, Clock } from 'lucide-react';
import {
  formatCountdown,
  formatCurrency,
  formatPrice,
} from '../../engine/assets';
import { useSharedClock } from '../../hooks/useClock';
import { useAssetQuote } from '../../hooks/useMarketQuotes';
import type { ActiveTrade } from '../../types/trading';

interface TradeCountdownProps {
  trade: ActiveTrade;
  onSelectSymbol?: (symbol: string) => void;
  compact?: boolean;
}

export const TradeCountdown: React.FC<TradeCountdownProps> = ({
  trade,
  onSelectSymbol,
  compact = false,
}) => {
  const now = useSharedClock(true);
  const quote = useAssetQuote(trade.symbol);

  const remainingMs = Math.max(0, trade.expiresAt - now);
  const totalMs = trade.durationSeconds * 1000;
  const pctRemaining = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));

  const isBuy = trade.direction === 'BUY';
  const currentPrice = quote.price;
  const isWinning =
    currentPrice !== trade.entryPrice &&
    (isBuy ? currentPrice > trade.entryPrice : currentPrice < trade.entryPrice);
  const isDraw = currentPrice === trade.entryPrice;
  const potentialProfit = Number((trade.amount * (trade.payoutPercent / 100)).toFixed(2));

  return (
    <div
      onClick={() => onSelectSymbol?.(trade.symbol)}
      className={`rounded-terminal border border-darkBorder bg-graphite hover:border-sage/40 transition-colors ${
        onSelectSymbol ? 'cursor-pointer' : ''
      } ${compact ? 'p-2.5' : 'p-3'}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-[3px] text-[10px] font-medium tracking-wider uppercase ${
              isBuy
                ? 'bg-terminalBuy/15 text-terminalBuy border border-terminalBuy/30'
                : 'bg-terminalSell/15 text-terminalSell border border-terminalSell/30'
            }`}
          >
            {isBuy ? (
              <ArrowUpRight className="w-3 h-3" />
            ) : (
              <ArrowDownRight className="w-3 h-3" />
            )}
            {trade.direction}
          </span>
          <span className="text-xs font-medium text-terminalText truncate">
            {trade.symbol}
          </span>
        </div>

        <div className="inline-flex items-center gap-1 tabular-nums-mono text-xs font-medium text-sage shrink-0">
          <Clock className="w-3 h-3" />
          {formatCountdown(remainingMs)}
        </div>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] tabular-nums-mono">
        <div className="flex items-center justify-between">
          <span className="text-terminalMuted font-sans">Entry</span>
          <span className="text-terminalText">
            {formatPrice(trade.entryPrice, trade.symbol)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-terminalMuted font-sans">Spot</span>
          <span
            className={
              isDraw
                ? 'text-terminalText'
                : isWinning
                ? 'text-terminalBuy'
                : 'text-terminalSell'
            }
          >
            {formatPrice(currentPrice, trade.symbol)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-terminalMuted font-sans">Stake</span>
          <span className="text-terminalText">{formatCurrency(trade.amount)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-terminalMuted font-sans">Est. Profit</span>
          <span className="text-terminalBuy">+{formatCurrency(potentialProfit)}</span>
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div className="flex-1 h-1 rounded-full bg-charcoalGreen overflow-hidden">
          <div
            className={`h-full transition-all duration-1000 ease-linear ${
              isDraw ? 'bg-sage' : isWinning ? 'bg-terminalBuy' : 'bg-terminalSell'
            }`}
            style={{ width: `${pctRemaining}%` }}
          />
        </div>
        <span
          className={`text-[9px] uppercase tracking-[0.14em] font-medium shrink-0 ${
            isDraw
              ? 'text-terminalMuted'
              : isWinning
              ? 'text-terminalBuy'
              : 'text-terminalSell'
          }`}
        >
          {isDraw ? 'At Entry' : isWinning ? 'In Profit' : 'Behind'}
        </span>
      </div>
    </div>
  );
};
