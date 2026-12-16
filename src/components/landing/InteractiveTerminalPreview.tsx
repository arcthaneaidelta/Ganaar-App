import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  formatCurrency,
  formatPercent,
  formatPrice,
} from '../../engine/assets';
import { useAssetQuote } from '../../hooks/useMarketQuotes';
import { useAurelStore } from '../../store/useAurelStore';
import type { Timeframe, TradeDirection } from '../../types/trading';
import { CandlestickChart } from '../terminal/CandlestickChart';

interface InteractiveTerminalPreviewProps {
  onLaunchTerminal: (symbol?: string) => void;
}

const PREVIEW_ASSETS = ['EUR/USD', 'GBP/USD', 'BTC/USD', 'XAU/USD', 'NAS100'];
const PREVIEW_TIMEFRAMES: Timeframe[] = ['1m', '5m', '15m', '1h', '1D'];

export const InteractiveTerminalPreview: React.FC<InteractiveTerminalPreviewProps> = ({
  onLaunchTerminal,
}) => {
  const [symbol, setSymbol] = useState('EUR/USD');
  const [timeframe, setTimeframe] = useState<Timeframe>('5m');
  const [direction, setDirection] = useState<TradeDirection>('BUY');
  const [amount, setAmount] = useState(50);

  const quote = useAssetQuote(symbol);
  const availableBalance = useAurelStore((s) => s.availableBalance);
  const activeTrades = useAurelStore((s) => s.activeTrades);
  const payoutPercent = useAurelStore((s) => s.settings.payoutPercent);
  const placeTrade = useAurelStore((s) => s.placeTrade);
  const [feedback, setFeedback] = useState<string | null>(null);

  const positive = quote.changePercent >= 0;
  const potentialProfit = Number((amount * (payoutPercent / 100)).toFixed(2));

  const handleQuickExecute = () => {
    const res = placeTrade({
      symbol,
      direction,
      amount,
      durationSeconds: 30,
    });
    if (!res.ok) {
      setFeedback(res.error ?? 'Unable to place trade.');
    } else {
      setFeedback(`Placed ${direction} on ${symbol} (30s) — tracked in your live session.`);
    }
  };

  return (
    <section className="bg-stone/70 py-20 lg:py-28 border-b border-borderLight">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-xl">
            <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-forest">
              INTERACTIVE WORKSPACE BRIDGE
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl text-charcoal leading-[1.06]">
              Experience the terminal before you enter.
            </h2>
            <p className="text-sm sm:text-base text-slate leading-relaxed">
              This preview runs on the exact same market simulation and local session state
              as the full terminal. Switch instruments, inspect candles, or place a 30-second
              simulated order.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onLaunchTerminal(symbol)}
            className="h-12 px-6 rounded-terminal bg-graphite text-terminalText text-xs font-medium tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 hover:bg-charcoalGreen transition-colors self-start lg:self-auto"
          >
            Open the Full Terminal
            <ArrowUpRight className="w-4 h-4 text-sage" />
          </button>
        </div>

        {/* Live Bridge Workspace */}
        <div className="rounded-editorial border border-darkBorder bg-graphite text-terminalText shadow-editorial overflow-hidden">
          {/* Top Bar */}
          <div className="px-4 py-3 border-b border-darkBorder bg-charcoalGreen flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {PREVIEW_ASSETS.map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => {
                    setSymbol(sym);
                    setFeedback(null);
                  }}
                  className={`px-3 py-1.5 rounded-terminal text-xs font-medium transition-colors ${
                    symbol === sym
                      ? 'bg-graphite text-terminalText border border-sage/40'
                      : 'text-terminalMuted hover:text-terminalText'
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                {PREVIEW_TIMEFRAMES.map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTimeframe(tf)}
                    className={`px-2 py-1 rounded text-[11px] tabular-nums-mono transition-colors ${
                      timeframe === tf
                        ? 'bg-forest/30 text-terminalText'
                        : 'text-terminalMuted hover:text-terminalText'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
              <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-darkBorder">
                <span className="tabular-nums-mono text-xs text-terminalText">
                  {formatPrice(quote.price, symbol)}
                </span>
                <span
                  className={`tabular-nums-mono text-[11px] ${
                    positive ? 'text-terminalBuy' : 'text-terminalSell'
                  }`}
                >
                  {formatPercent(quote.changePercent)}
                </span>
              </div>
            </div>
          </div>

          {/* Body: Chart + Execution Side */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-9 h-[360px] sm:h-[420px] border-b lg:border-b-0 lg:border-r border-darkBorder">
              <CandlestickChart
                symbol={symbol}
                timeframe={timeframe}
                activeTrades={activeTrades}
                indicators={{ sma: true, ema: false, bollinger: false }}
              />
            </div>

            <div className="lg:col-span-3 p-5 bg-charcoalGreen/60 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-terminalMuted">Local Balance</span>
                  <span className="tabular-nums-mono font-medium text-terminalText">
                    {formatCurrency(availableBalance)}
                  </span>
                </div>

                {/* Direction switch */}
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-terminal bg-graphite border border-darkBorder">
                  <button
                    type="button"
                    onClick={() => setDirection('BUY')}
                    className={`h-8 rounded-[3px] text-xs font-medium tracking-wider uppercase transition-colors ${
                      direction === 'BUY'
                        ? 'bg-botanical text-white'
                        : 'text-terminalMuted hover:text-terminalText'
                    }`}
                  >
                    Buy
                  </button>
                  <button
                    type="button"
                    onClick={() => setDirection('SELL')}
                    className={`h-8 rounded-[3px] text-xs font-medium tracking-wider uppercase transition-colors ${
                      direction === 'SELL'
                        ? 'bg-brick text-white'
                        : 'text-terminalMuted hover:text-terminalText'
                    }`}
                  >
                    Sell
                  </button>
                </div>

                {/* Amount */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-terminalMuted">Trade Amount</span>
                    <span className="tabular-nums-mono text-terminalText">
                      {formatCurrency(amount)}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[10, 25, 50, 100].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setAmount(val)}
                        className={`h-8 rounded-terminal border text-xs tabular-nums-mono transition-colors ${
                          amount === val
                            ? 'border-sage bg-graphite text-terminalText'
                            : 'border-darkBorder text-terminalMuted hover:text-terminalText'
                        }`}
                      >
                        ${val}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-darkBorder space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-terminalMuted">Duration</span>
                    <span className="tabular-nums-mono">30 seconds</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-terminalMuted">Potential Profit ({payoutPercent}%)</span>
                    <span className="tabular-nums-mono text-terminalBuy">
                      +{formatCurrency(potentialProfit)}
                    </span>
                  </div>
                </div>

                {feedback && (
                  <p className="text-[11px] text-sage bg-graphite/80 border border-darkBorder rounded-terminal p-2.5 leading-snug">
                    {feedback}
                  </p>
                )}
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleQuickExecute}
                  className={`w-full h-10 rounded-terminal text-xs font-medium tracking-[0.1em] uppercase text-white transition-colors ${
                    direction === 'BUY'
                      ? 'bg-botanical hover:bg-botanical/90'
                      : 'bg-brick hover:bg-brick/90'
                  }`}
                >
                  Place Simulated {direction}
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchTerminal(symbol)}
                  className="w-full h-9 rounded-terminal border border-darkBorder text-xs text-terminalMuted hover:text-terminalText hover:bg-terminalHover transition-colors"
                >
                  Open Full Terminal →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
