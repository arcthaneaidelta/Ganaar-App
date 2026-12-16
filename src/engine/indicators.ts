import type { Candle } from '../types/trading';

export interface LinePoint {
  time: number;
  value: number;
}

export interface BollingerOutput {
  upper: LinePoint[];
  middle: LinePoint[];
  lower: LinePoint[];
}

export function calculateSMA(candles: Candle[], period = 20): LinePoint[] {
  if (candles.length < period) return [];
  const result: LinePoint[] = [];
  let sum = 0;

  for (let i = 0; i < candles.length; i++) {
    sum += candles[i].close;
    if (i >= period) {
      sum -= candles[i - period].close;
    }
    if (i >= period - 1) {
      result.push({
        time: candles[i].time,
        value: sum / period,
      });
    }
  }

  return result;
}

export function calculateEMA(candles: Candle[], period = 14): LinePoint[] {
  if (candles.length < period) return [];
  const result: LinePoint[] = [];
  const k = 2 / (period + 1);

  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += candles[i].close;
  }
  let ema = sum / period;
  result.push({ time: candles[period - 1].time, value: ema });

  for (let i = period; i < candles.length; i++) {
    ema = candles[i].close * k + ema * (1 - k);
    result.push({ time: candles[i].time, value: ema });
  }

  return result;
}

export function calculateBollingerBands(
  candles: Candle[],
  period = 20,
  multiplier = 2
): BollingerOutput {
  if (candles.length < period) {
    return { upper: [], middle: [], lower: [] };
  }

  const upper: LinePoint[] = [];
  const middle: LinePoint[] = [];
  const lower: LinePoint[] = [];

  for (let i = period - 1; i < candles.length; i++) {
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sum += candles[j].close;
    }
    const mean = sum / period;

    let sqDiffSum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      const diff = candles[j].close - mean;
      sqDiffSum += diff * diff;
    }
    const stdDev = Math.sqrt(sqDiffSum / period);
    const t = candles[i].time;

    middle.push({ time: t, value: mean });
    upper.push({ time: t, value: mean + multiplier * stdDev });
    lower.push({ time: t, value: mean - multiplier * stdDev });
  }

  return { upper, middle, lower };
}
