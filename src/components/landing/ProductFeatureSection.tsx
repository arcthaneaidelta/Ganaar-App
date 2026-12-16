import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  Laptop,
  Monitor,
  Sliders,
} from 'lucide-react';
import {
  formatCurrency,
  formatPercent,
  formatPrice,
} from '../../engine/assets';
import { marketEngine } from '../../engine/marketSimulation';
import { useAssetQuote } from '../../hooks/useMarketQuotes';
import { useAurelStore } from '../../store/useAurelStore';
import type { Timeframe, TradeDirection } from '../../types/trading';
import { CandlestickChart } from '../terminal/CandlestickChart';

interface ProductFeatureSectionProps {
  onLaunchTerminal: (symbol?: string) => void;
}

const PREVIEW_TIMEFRAMES: Timeframe[] = ['1m', '5m', '15m', '1h', '4h'];

export const ProductFeatureSection: React.FC<ProductFeatureSectionProps> = ({
  onLaunchTerminal,
}) => {
  // Feature 01 state
  const [f1Timeframe, setF1Timeframe] = useState<Timeframe>('5m');
  const [f1ShowSma, setF1ShowSma] = useState(true);

  // Feature 02 working miniature trade simulator (10s fast demo cycle)
  const eurQuote = useAssetQuote('EUR/USD');
  const [miniAmount, setMiniAmount] = useState(50);
  const [miniTrade, setMiniTrade] = useState<{
    direction: TradeDirection;
    entryPrice: number;
    amount: number;
    remainingSec: number;
  } | null>(null);
  const [miniResult, setMiniResult] = useState<{
    outcome: 'WIN' | 'LOSS' | 'DRAW';
    net: number;
    entryPrice: number;
    exitPrice: number;
    direction: TradeDirection;
  } | null>(null);

  useEffect(() => {
    if (!miniTrade) return;
    if (miniTrade.remainingSec <= 0) {
      const exitPrice = marketEngine.getPrice('EUR/USD');
      let outcome: 'WIN' | 'LOSS' | 'DRAW' = 'DRAW';
      if (exitPrice !== miniTrade.entryPrice) {
        const won =
          miniTrade.direction === 'BUY'
            ? exitPrice > miniTrade.entryPrice
            : exitPrice < miniTrade.entryPrice;
        outcome = won ? 'WIN' : 'LOSS';
      }
      const net =
        outcome === 'WIN'
          ? Number((miniTrade.amount * 0.85).toFixed(2))
          : outcome === 'LOSS'
          ? -miniTrade.amount
          : 0;
      setMiniResult({
        outcome,
        net,
        entryPrice: miniTrade.entryPrice,
        exitPrice,
        direction: miniTrade.direction,
      });
      setMiniTrade(null);
      return;
    }

    const id = window.setTimeout(() => {
      setMiniTrade((prev) =>
        prev ? { ...prev, remainingSec: prev.remainingSec - 1 } : null
      );
    }, 1000);
    return () => window.clearTimeout(id);
  }, [miniTrade]);

  const startMiniTrade = (direction: TradeDirection) => {
    setMiniResult(null);
    setMiniTrade({
      direction,
      entryPrice: eurQuote.price,
      amount: miniAmount,
      remainingSec: 10,
    });
  };

  // Feature 03 local session interactive balance preview
  const availableBalance = useAurelStore((s) => s.availableBalance);
  const startingBalance = useAurelStore((s) => s.settings.startingBalance);
  const completedTrades = useAurelStore((s) => s.completedTrades);
  const setStartingBalance = useAurelStore((s) => s.setStartingBalance);

  // Feature 04 device frame toggle
  const [deviceView, setDeviceView] = useState<'desktop' | 'laptop'>('desktop');

  const eurPositive = eurQuote.changePercent >= 0;

  return (
    <div className="bg-porcelain text-charcoal">
      {/* 5.4 Platform Introduction — Asymmetrical Editorial Layout */}
      <section
        id="platform"
        className="max-w-[1360px] mx-auto px-5 sm:px-8 py-20 lg:py-28 border-b border-borderLight"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 space-y-6"
          >
            <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-forest">
              THE TERMINAL EXPERIENCE
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl leading-[1.06] text-charcoal">
              Everything important.
              <br />
              Nothing unnecessary.
            </h2>
            <p className="text-sm sm:text-base text-slate leading-relaxed">
              Professional traders do not need visual noise. AUREL strips away decorative
              widgets and promotional clutter, leaving an uncluttered workstation where
              candlestick structure, execution controls, and session accounting remain in
              complete alignment.
            </p>
            <div className="grid grid-cols-2 gap-6 pt-4 border-t border-borderLight">
              <div>
                <p className="tabular-nums-mono text-xl font-medium text-charcoal">13</p>
                <p className="mt-1 text-xs text-slate">Simulated instruments across 4 classes</p>
              </div>
              <div>
                <p className="tabular-nums-mono text-xl font-medium text-charcoal">7</p>
                <p className="mt-1 text-xs text-slate">Aggregated chart timeframes</p>
              </div>
            </div>
          </motion.div>

          {/* Right side: Live miniature workspace */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="rounded-editorial border border-darkBorder bg-graphite text-terminalText shadow-editorial overflow-hidden">
              <div className="px-4 py-3 border-b border-darkBorder bg-charcoalGreen flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium tracking-wide">EUR/USD</span>
                  <span className="tabular-nums-mono text-xs text-terminalText">
                    {formatPrice(eurQuote.price, 'EUR/USD')}
                  </span>
                  <span
                    className={`tabular-nums-mono text-[11px] ${
                      eurPositive ? 'text-terminalBuy' : 'text-terminalSell'
                    }`}
                  >
                    {eurPositive ? '▲' : '▼'} {formatPercent(eurQuote.changePercent)}
                  </span>
                </div>
                <span className="text-[10px] uppercase tracking-[0.16em] text-terminalMuted">
                  Live Preview · 1m
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-8 h-[270px] border-b sm:border-b-0 sm:border-r border-darkBorder">
                  <CandlestickChart
                    symbol="EUR/USD"
                    timeframe="1m"
                    compact
                    height={270}
                    indicators={{ sma: true, ema: false, bollinger: false }}
                  />
                </div>
                <div className="sm:col-span-4 p-4 bg-charcoalGreen/50 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-terminalMuted">Simulated Stake</span>
                      <span className="tabular-nums-mono text-terminalText">$100.00</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-terminalMuted">Duration</span>
                      <span className="tabular-nums-mono text-terminalText">60s</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-terminalMuted">Payout</span>
                      <span className="tabular-nums-mono text-terminalBuy">85% (+$85.00)</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => onLaunchTerminal('EUR/USD')}
                      className="w-full h-9 rounded-terminal bg-botanical text-white text-xs font-medium tracking-wider uppercase hover:bg-botanical/90 transition-colors"
                    >
                      Open EUR/USD
                    </button>
                    <p className="text-[10px] text-center text-terminalMuted">
                      Click to launch full workstation
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 5.5 Feature 01 — Precision Charting */}
      <section
        id="technology"
        className="max-w-[1360px] mx-auto px-5 sm:px-8 py-20 lg:py-24 border-b border-borderLight"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-xl">
            <p className="tabular-nums-mono text-xs text-forest tracking-[0.14em] uppercase">
              01 — Precision Charting
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl text-charcoal leading-[1.06]">
              Read every movement.
            </h2>
            <p className="text-sm sm:text-base text-slate leading-relaxed">
              Powered by TradingView Lightweight Charts with true timeframe aggregation,
              volume histograms, live crosshair OHLC inspection, and real technical
              indicators. Switch timeframes below to test live responsiveness.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-terminal border border-borderLight bg-surface p-1">
              {PREVIEW_TIMEFRAMES.map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setF1Timeframe(tf)}
                  className={`px-3 py-1.5 rounded-[3px] text-xs tabular-nums-mono transition-colors ${
                    f1Timeframe === tf
                      ? 'bg-graphite text-terminalText font-medium'
                      : 'text-slate hover:text-charcoal'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setF1ShowSma((v) => !v)}
              className={`h-9 px-3.5 rounded-terminal border text-xs font-medium transition-colors ${
                f1ShowSma
                  ? 'border-forest bg-forest/10 text-forest'
                  : 'border-borderLight bg-surface text-slate hover:text-charcoal'
              }`}
            >
              SMA 20 {f1ShowSma ? 'On' : 'Off'}
            </button>
          </div>
        </div>

        <div className="rounded-editorial border border-darkBorder bg-graphite overflow-hidden shadow-editorial h-[380px] sm:h-[440px]">
          <CandlestickChart
            symbol="BTC/USD"
            timeframe={f1Timeframe}
            showVolume
            showGrid
            showCrosshair
            indicators={{ sma: f1ShowSma, ema: false, bollinger: false }}
          />
        </div>
      </section>

      {/* 5.5 Feature 02 & 03 — Controlled Trade Simulation & Local Session Management */}
      <section
        id="features"
        className="max-w-[1360px] mx-auto px-5 sm:px-8 py-20 lg:py-24 border-b border-borderLight"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
          {/* Feature 02 — Controlled Trade Simulation */}
          <div className="rounded-editorial border border-borderLight bg-surface p-6 sm:p-8 flex flex-col justify-between gap-8">
            <div className="space-y-3">
              <p className="tabular-nums-mono text-xs text-forest tracking-[0.14em] uppercase">
                02 — Controlled Trade Simulation
              </p>
              <h3 className="font-editorial text-3xl sm:text-4xl text-charcoal leading-[1.08]">
                Every decision, clearly tracked.
              </h3>
              <p className="text-sm text-slate leading-relaxed">
                Test a live 10-second simulated execution against the real-time EUR/USD feed
                right here. Entry price, countdown, and payout settlement are calculated live.
              </p>
            </div>

            {/* Working miniature trade ticket */}
            <div className="rounded-control border border-darkBorder bg-graphite text-terminalText p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-darkBorder pb-3">
                <div>
                  <p className="text-xs font-medium">EUR/USD</p>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-terminalMuted">
                    10s Demo Settlement · 85% Payout
                  </p>
                </div>
                <div className="text-right">
                  <p className="tabular-nums-mono text-sm font-medium text-terminalText">
                    {formatPrice(eurQuote.price, 'EUR/USD')}
                  </p>
                  <p className="text-[10px] text-terminalMuted">Simulated Spot</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-terminalMuted">Amount</span>
                <div className="flex items-center gap-1.5">
                  {[10, 25, 50, 100].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      disabled={!!miniTrade}
                      onClick={() => setMiniAmount(amt)}
                      className={`h-8 px-2.5 rounded-terminal text-xs tabular-nums-mono border transition-colors ${
                        miniAmount === amt
                          ? 'border-sage bg-charcoalGreen text-terminalText'
                          : 'border-darkBorder text-terminalMuted hover:text-terminalText'
                      }`}
                    >
                      ${amt}
                    </button>
                  ))}
                </div>
              </div>

              {miniTrade ? (
                <div className="rounded-terminal border border-darkBorder bg-charcoalGreen p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium flex items-center gap-1.5">
                      {miniTrade.direction === 'BUY' ? (
                        <ArrowUpRight className="w-3.5 h-3.5 text-terminalBuy" />
                      ) : (
                        <ArrowDownRight className="w-3.5 h-3.5 text-terminalSell" />
                      )}
                      {miniTrade.direction} · {formatCurrency(miniTrade.amount)}
                    </span>
                    <span className="tabular-nums-mono text-sage">
                      00:{String(miniTrade.remainingSec).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] tabular-nums-mono text-terminalMuted">
                    <span>Entry: {formatPrice(miniTrade.entryPrice, 'EUR/USD')}</span>
                    <span>Now: {formatPrice(eurQuote.price, 'EUR/USD')}</span>
                  </div>
                  <div className="h-1 w-full bg-graphite rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sage transition-all duration-1000 ease-linear"
                      style={{ width: `${(miniTrade.remainingSec / 10) * 100}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => startMiniTrade('BUY')}
                    className="h-10 rounded-terminal bg-botanical text-white text-xs font-medium tracking-[0.1em] uppercase hover:bg-botanical/90 transition-colors active:scale-[0.99]"
                  >
                    Buy
                  </button>
                  <button
                    type="button"
                    onClick={() => startMiniTrade('SELL')}
                    className="h-10 rounded-terminal bg-brick text-white text-xs font-medium tracking-[0.1em] uppercase hover:bg-brick/90 transition-colors active:scale-[0.99]"
                  >
                    Sell
                  </button>
                </div>
              )}

              {miniResult && !miniTrade && (
                <div
                  className={`rounded-terminal border px-3.5 py-2.5 text-xs flex items-center justify-between ${
                    miniResult.outcome === 'WIN'
                      ? 'border-terminalBuy/40 bg-terminalBuy/10 text-terminalBuy'
                      : miniResult.outcome === 'LOSS'
                      ? 'border-terminalSell/40 bg-terminalSell/10 text-terminalSell'
                      : 'border-darkBorder bg-charcoalGreen text-terminalMuted'
                  }`}
                >
                  <span>
                    {miniResult.direction} settled ({miniResult.outcome})
                  </span>
                  <span className="tabular-nums-mono font-medium">
                    {formatCurrency(miniResult.net, true)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Feature 03 — Local Session Management */}
          <div className="rounded-editorial border border-borderLight bg-surface p-6 sm:p-8 flex flex-col justify-between gap-8">
            <div className="space-y-3">
              <p className="tabular-nums-mono text-xs text-forest tracking-[0.14em] uppercase">
                03 — Local Session Management
              </p>
              <h3 className="font-editorial text-3xl sm:text-4xl text-charcoal leading-[1.08]">
                Your session. Your control.
              </h3>
              <p className="text-sm text-slate leading-relaxed">
                All balances, positions, and preferences are stored locally in your browser.
                Adjust your starting balance below and watch the session reconcile instantly.
              </p>
            </div>

            <div className="rounded-control border border-borderLight bg-porcelain p-5 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate">
                    Available Local Balance
                  </p>
                  <p className="mt-1 tabular-nums-mono text-2xl font-medium text-charcoal">
                    {formatCurrency(availableBalance)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate">
                    Starting Base
                  </p>
                  <p className="mt-1 tabular-nums-mono text-sm text-forest font-medium">
                    {formatCurrency(startingBalance)}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate">
                  <span className="inline-flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-forest" />
                    Adjust starting balance
                  </span>
                  <span className="tabular-nums-mono text-[11px]">Persisted locally</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[5000, 10000, 25000, 50000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setStartingBalance(val)}
                      className={`h-9 rounded-terminal border text-xs tabular-nums-mono transition-colors ${
                        startingBalance === val
                          ? 'border-forest bg-graphite text-terminalText'
                          : 'border-borderLight bg-surface text-charcoal hover:border-charcoal/40'
                      }`}
                    >
                      ${(val / 1000).toFixed(0)}k
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-borderLight space-y-2">
                <p className="text-[10px] uppercase tracking-[0.16em] text-slate">
                  Recent Session Records
                </p>
                {completedTrades.slice(0, 3).map((trade) => (
                  <div
                    key={trade.id}
                    className="flex items-center justify-between text-xs py-1 border-b border-borderLight/60 last:border-b-0"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-charcoal">{trade.symbol}</span>
                      <span className="text-[10px] uppercase text-slate">{trade.direction}</span>
                    </div>
                    <span
                      className={`tabular-nums-mono font-medium ${
                        trade.netProfit > 0
                          ? 'text-botanical'
                          : trade.netProfit < 0
                          ? 'text-brick'
                          : 'text-slate'
                      }`}
                    >
                      {formatCurrency(trade.netProfit, true)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5.5 Feature 04 — Desktop-Ready Experience */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 py-20 lg:py-24 border-b border-borderLight">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-xl">
            <p className="tabular-nums-mono text-xs text-forest tracking-[0.14em] uppercase">
              04 — Desktop-Ready Experience
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl text-charcoal leading-[1.06]">
              A focused workspace without distractions.
            </h2>
            <p className="text-sm sm:text-base text-slate leading-relaxed">
              Designed from the ground up as a borderless fullscreen workstation with
              keyboard shortcuts and modular architecture ready for future Electron desktop
              packaging.
            </p>
          </div>

          <div className="inline-flex items-center rounded-terminal border border-borderLight bg-surface p-1 self-start">
            <button
              type="button"
              onClick={() => setDeviceView('desktop')}
              className={`h-9 px-3.5 rounded-[3px] text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                deviceView === 'desktop'
                  ? 'bg-graphite text-terminalText'
                  : 'text-slate hover:text-charcoal'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Desktop Workstation
            </button>
            <button
              type="button"
              onClick={() => setDeviceView('laptop')}
              className={`h-9 px-3.5 rounded-[3px] text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                deviceView === 'laptop'
                  ? 'bg-graphite text-terminalText'
                  : 'text-slate hover:text-charcoal'
              }`}
            >
              <Laptop className="w-3.5 h-3.5" />
              Laptop View
            </button>
          </div>
        </div>

        {/* Framed Desktop / Laptop Hardware Mockup */}
        <div className="flex justify-center">
          <motion.div
            layout
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className={`w-full transition-all ${
              deviceView === 'desktop' ? 'max-w-[1160px]' : 'max-w-[860px]'
            }`}
          >
            <div className="rounded-t-editorial border border-darkBorder bg-graphiteDeep p-2.5 sm:p-3 shadow-editorial">
              {/* Minimal window titlebar */}
              <div className="flex items-center justify-between px-2 pb-2.5 text-[10px] text-terminalMuted">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-darkBorder" />
                  <span className="w-2.5 h-2.5 rounded-full bg-darkBorder" />
                  <span className="w-2.5 h-2.5 rounded-full bg-darkBorder" />
                </div>
                <span className="tracking-[0.2em] uppercase">
                  AUREL — {deviceView === 'desktop' ? 'Borderless Workstation (1440×900)' : 'Compact Laptop (1280×800)'}
                </span>
                <span className="tabular-nums-mono text-sage">60 FPS TARGET</span>
              </div>

              {/* Inner miniature workstation layout */}
              <div className="rounded-terminal border border-darkBorder bg-graphite overflow-hidden grid grid-cols-12">
                {/* Left icon rail */}
                <div className="hidden sm:flex col-span-1 border-r border-darkBorder bg-charcoalGreen/60 flex-col items-center py-4 gap-4">
                  <div className="w-5 h-5 rounded-[3px] bg-sage/20 border border-sage/40" />
                  <div className="w-4 h-4 rounded-[2px] bg-darkBorder" />
                  <div className="w-4 h-4 rounded-[2px] bg-darkBorder" />
                  <div className="w-4 h-4 rounded-[2px] bg-darkBorder" />
                </div>

                {/* Center chart */}
                <div className="col-span-12 sm:col-span-8 h-[280px] sm:h-[320px] border-r border-darkBorder">
                  <CandlestickChart
                    symbol="XAU/USD"
                    timeframe="15m"
                    compact
                    height={320}
                    indicators={{ sma: true, ema: true, bollinger: false }}
                  />
                </div>

                {/* Right execution summary */}
                <div className="hidden sm:flex col-span-3 bg-charcoalGreen/40 p-4 flex-col justify-between text-terminalText">
                  <div className="space-y-3">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-terminalMuted">
                      Order Ticket
                    </p>
                    <div className="p-2.5 rounded-terminal border border-darkBorder bg-graphite">
                      <p className="text-[10px] text-terminalMuted">Instrument</p>
                      <p className="text-xs font-medium mt-0.5">XAU/USD</p>
                    </div>
                    <div className="p-2.5 rounded-terminal border border-darkBorder bg-graphite">
                      <p className="text-[10px] text-terminalMuted">Allocation</p>
                      <p className="tabular-nums-mono text-xs mt-0.5">$100.00 · 60s</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => onLaunchTerminal('XAU/USD')}
                      className="w-full h-9 rounded-terminal bg-forest text-white text-[11px] font-medium tracking-[0.08em] uppercase hover:bg-forest/90 transition-colors"
                    >
                      Launch Live
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Subtle hardware base */}
            <div className="mx-auto h-3 bg-stone border-x border-b border-borderLight rounded-b-lg w-[96%]" />
          </motion.div>
        </div>
      </section>
    </div>
  );
};
