import { ASSETS, TIMEFRAME_SECONDS, TIMEFRAMES, getAsset } from './assets';
import type { AssetDefinition, AssetQuote, Candle, Timeframe } from '../types/trading';

type QuoteListener = (quotes: Record<string, AssetQuote>) => void;
type CandleListener = (candle: Candle, isNewCandle: boolean) => void;

const HISTORY_LENGTH = 200;
const TICK_INTERVAL_MS = 750;

// Deterministic Mulberry32 PRNG
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Box-Muller normal distribution sample
function nextGaussian(rng: () => number): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function roundToDecimals(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

class MarketSimulationEngine {
  private quotes: Record<string, AssetQuote> = {};
  private seriesCache: Map<string, Candle[]> = new Map();
  private momentum: Record<string, number> = {};
  private liveRng: () => number = createRng(20260417);
  private quoteListeners: Set<QuoteListener> = new Set();
  private candleListeners: Map<string, Set<CandleListener>> = new Map();
  private timerId: number | null = null;
  private isStarted = false;
  private boundVisibilityHandler: () => void;

  constructor() {
    this.boundVisibilityHandler = this.handleVisibilityChange.bind(this);
    this.initializeAll();
  }

  private cacheKey(symbol: string, timeframe: Timeframe): string {
    return `${symbol}__${timeframe}`;
  }

  private initializeAll(): void {
    this.seriesCache.clear();
    const nowSec = Math.floor(Date.now() / 1000);

    for (const asset of ASSETS) {
      this.momentum[asset.symbol] = 0;
      // Generate 1m series first to establish current price and 24h reference
      const candles1m = this.generateHistoricalSeries(asset, '1m', nowSec, asset.basePrice);
      this.seriesCache.set(this.cacheKey(asset.symbol, '1m'), candles1m);

      const latest = candles1m[candles1m.length - 1];
      const openRef = candles1m[Math.max(0, candles1m.length - 140)].open;
      let high24h = latest.high;
      let low24h = latest.low;
      for (const c of candles1m) {
        if (c.high > high24h) high24h = c.high;
        if (c.low < low24h) low24h = c.low;
      }

      const changePercent = ((latest.close - openRef) / openRef) * 100;
      this.quotes[asset.symbol] = {
        symbol: asset.symbol,
        price: latest.close,
        open24h: openRef,
        changePercent,
        high24h,
        low24h,
        timestamp: Date.now(),
      };
    }
  }

  /**
   * Generates deterministic, natural-looking OHLCV candles ending at targetClose
   * so switching timeframes stays coherent with the live price.
   */
  private generateHistoricalSeries(
    asset: AssetDefinition,
    timeframe: Timeframe,
    nowSec: number,
    targetClose: number
  ): Candle[] {
    const interval = TIMEFRAME_SECONDS[timeframe];
    const tfIndex = TIMEFRAMES.indexOf(timeframe);
    const rng = createRng(asset.seed + tfIndex * 7919);

    const lastBucket = Math.floor(nowSec / interval) * interval;
    const scaleFactor = Math.sqrt(interval / 60);
    const stepVol = asset.volatility * scaleFactor;

    // Build a raw price path backward/forward with gentle wave structure + mean reversion
    const rawCloses: number[] = new Array(HISTORY_LENGTH);
    let price = asset.basePrice;
    let drift = (rng() - 0.48) * stepVol * 0.22;

    for (let i = 0; i < HISTORY_LENGTH; i++) {
      // Gentle regime shifts every ~35 bars for natural market structure
      if (i % 35 === 0) {
        drift = (rng() - 0.48) * stepVol * 0.28;
      }
      const wave = Math.sin(i / 14 + tfIndex) * stepVol * 0.16;
      const shock = nextGaussian(rng) * stepVol;
      const pullToBase = ((asset.basePrice - price) / asset.basePrice) * 0.025;
      const pctMove = Math.max(-stepVol * 3.2, Math.min(stepVol * 3.2, drift + wave + shock + pullToBase));
      price = price * (1 + pctMove);
      rawCloses[i] = price;
    }

    // Shift path multiplicatively so the final close matches targetClose seamlessly
    const ratio = targetClose / rawCloses[HISTORY_LENGTH - 1];
    const candles: Candle[] = [];

    for (let i = 0; i < HISTORY_LENGTH; i++) {
      const time = lastBucket - (HISTORY_LENGTH - 1 - i) * interval;
      const close = roundToDecimals(rawCloses[i] * ratio, asset.decimals);
      const open =
        i === 0
          ? roundToDecimals(close * (1 + (rng() - 0.5) * stepVol * 0.6), asset.decimals)
          : candles[i - 1].close;

      const bodyRange = Math.abs(close - open);
      const minWick = close * stepVol * 0.18;
      const upperWick = (bodyRange * (0.25 + rng() * 0.95) + minWick * rng());
      const lowerWick = (bodyRange * (0.25 + rng() * 0.95) + minWick * rng());

      const high = roundToDecimals(Math.max(open, close) + upperWick, asset.decimals);
      const low = roundToDecimals(Math.max(0.00001, Math.min(open, close) - lowerWick), asset.decimals);

      const baseVol = (asset.category === 'Crypto' ? 420 : asset.category === 'Indices' ? 1800 : 1200) * scaleFactor;
      const activityBoost = 1 + Math.min(3.5, (bodyRange / (close * stepVol + 1e-9)) * 1.15);
      const volume = Math.round(baseVol * (0.45 + rng() * 0.9) * activityBoost);

      candles.push({
        time,
        open,
        high,
        low,
        close,
        volume,
      });
    }

    return candles;
  }

  public start(): void {
    if (this.isStarted) return;
    this.isStarted = true;
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.boundVisibilityHandler);
    }
    this.scheduleLoop();
  }

  public stop(): void {
    this.isStarted = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.boundVisibilityHandler);
    }
  }

  private handleVisibilityChange(): void {
    if (typeof document === 'undefined') return;
    if (document.hidden) {
      if (this.timerId !== null) {
        window.clearInterval(this.timerId);
        this.timerId = null;
      }
    } else if (this.isStarted && this.timerId === null) {
      this.scheduleLoop();
    }
  }

  private scheduleLoop(): void {
    if (typeof window === 'undefined') return;
    if (this.timerId !== null) window.clearInterval(this.timerId);
    this.timerId = window.setInterval(() => this.tick(), TICK_INTERVAL_MS);
  }

  private tick(): void {
    const nowMs = Date.now();
    const nowSec = Math.floor(nowMs / 1000);

    for (const asset of ASSETS) {
      const quote = this.quotes[asset.symbol];
      if (!quote) continue;

      // Bounded stochastic micro-step
      const tickVol = asset.volatility * 0.22;
      const noise = nextGaussian(this.liveRng) * tickVol;
      const prevMomentum = this.momentum[asset.symbol] ?? 0;
      const meanReversion = ((asset.basePrice - quote.price) / asset.basePrice) * 0.008;
      const nextMom = prevMomentum * 0.65 + noise * 0.35;
      this.momentum[asset.symbol] = nextMom;

      const pctStep = Math.max(-tickVol * 2.6, Math.min(tickVol * 2.6, nextMom + noise * 0.7 + meanReversion));
      const nextPrice = roundToDecimals(Math.max(0.0001, quote.price * (1 + pctStep)), asset.decimals);

      const high24h = Math.max(quote.high24h, nextPrice);
      const low24h = Math.min(quote.low24h, nextPrice);
      const changePercent = ((nextPrice - quote.open24h) / quote.open24h) * 100;

      this.quotes[asset.symbol] = {
        ...quote,
        price: nextPrice,
        high24h,
        low24h,
        changePercent,
        timestamp: nowMs,
      };

      // Update all cached timeframes for this asset
      for (const tf of TIMEFRAMES) {
        const key = this.cacheKey(asset.symbol, tf);
        const series = this.seriesCache.get(key);
        if (!series || series.length === 0) continue;

        const interval = TIMEFRAME_SECONDS[tf];
        const bucket = Math.floor(nowSec / interval) * interval;
        const last = series[series.length - 1];
        let isNewCandle = false;
        let updatedCandle: Candle;

        const volIncrement = Math.max(
          5,
          Math.round((18 + this.liveRng() * 55) * (1 + Math.abs(pctStep) / (tickVol + 1e-9)))
        );

        if (bucket > last.time) {
          isNewCandle = true;
          updatedCandle = {
            time: bucket,
            open: last.close,
            high: Math.max(last.close, nextPrice),
            low: Math.min(last.close, nextPrice),
            close: nextPrice,
            volume: volIncrement,
          };
          series.push(updatedCandle);
          if (series.length > 260) {
            series.shift();
          }
        } else {
          updatedCandle = {
            ...last,
            high: Math.max(last.high, nextPrice),
            low: Math.min(last.low, nextPrice),
            close: nextPrice,
            volume: last.volume + volIncrement,
          };
          series[series.length - 1] = updatedCandle;
        }

        const listeners = this.candleListeners.get(key);
        if (listeners && listeners.size > 0) {
          for (const listener of listeners) {
            listener(updatedCandle, isNewCandle);
          }
        }
      }
    }

    if (this.quoteListeners.size > 0) {
      const snapshot = { ...this.quotes };
      for (const listener of this.quoteListeners) {
        listener(snapshot);
      }
    }
  }

  public getQuotes(): Record<string, AssetQuote> {
    return { ...this.quotes };
  }

  public getQuote(symbol: string): AssetQuote {
    return this.quotes[symbol] ?? this.quotes[ASSETS[0].symbol];
  }

  public getPrice(symbol: string): number {
    return this.getQuote(symbol).price;
  }

  public getCandles(symbol: string, timeframe: Timeframe): Candle[] {
    const key = this.cacheKey(symbol, timeframe);
    let series = this.seriesCache.get(key);
    if (!series) {
      const asset = getAsset(symbol);
      const currentPrice = this.getPrice(asset.symbol);
      const nowSec = Math.floor(Date.now() / 1000);
      series = this.generateHistoricalSeries(asset, timeframe, nowSec, currentPrice);
      this.seriesCache.set(key, series);
    }
    return series.slice();
  }

  public subscribeQuotes(listener: QuoteListener): () => void {
    this.quoteListeners.add(listener);
    listener({ ...this.quotes });
    return () => {
      this.quoteListeners.delete(listener);
    };
  }

  public subscribeCandle(
    symbol: string,
    timeframe: Timeframe,
    listener: CandleListener
  ): () => void {
    // Ensure series exists before subscribing
    this.getCandles(symbol, timeframe);
    const key = this.cacheKey(symbol, timeframe);
    let set = this.candleListeners.get(key);
    if (!set) {
      set = new Set();
      this.candleListeners.set(key, set);
    }
    set.add(listener);
    return () => {
      const current = this.candleListeners.get(key);
      if (current) {
        current.delete(listener);
        if (current.size === 0) {
          this.candleListeners.delete(key);
        }
      }
    };
  }

  public resetMarketData(): void {
    this.liveRng = createRng(Date.now() % 1000000);
    this.initializeAll();
    if (this.quoteListeners.size > 0) {
      const snapshot = { ...this.quotes };
      for (const listener of this.quoteListeners) {
        listener(snapshot);
      }
    }
  }
}

export const marketEngine = new MarketSimulationEngine();
