import type { AssetCategory, AssetDefinition, Timeframe } from '../types/trading';

export const ASSETS: AssetDefinition[] = [
  // Forex
  {
    symbol: 'EUR/USD',
    name: 'Euro / US Dollar',
    category: 'Forex',
    basePrice: 1.08452,
    decimals: 5,
    volatility: 0.00038,
    seed: 104729,
    unitLabel: 'FX Spot',
  },
  {
    symbol: 'GBP/USD',
    name: 'British Pound / US Dollar',
    category: 'Forex',
    basePrice: 1.2718,
    decimals: 5,
    volatility: 0.00044,
    seed: 208141,
    unitLabel: 'FX Spot',
  },
  {
    symbol: 'USD/JPY',
    name: 'US Dollar / Japanese Yen',
    category: 'Forex',
    basePrice: 149.82,
    decimals: 3,
    volatility: 0.00048,
    seed: 311953,
    unitLabel: 'FX Spot',
  },
  {
    symbol: 'AUD/USD',
    name: 'Australian Dollar / US Dollar',
    category: 'Forex',
    basePrice: 0.6542,
    decimals: 5,
    volatility: 0.00042,
    seed: 419267,
    unitLabel: 'FX Spot',
  },
  {
    symbol: 'USD/CAD',
    name: 'US Dollar / Canadian Dollar',
    category: 'Forex',
    basePrice: 1.3584,
    decimals: 5,
    volatility: 0.00039,
    seed: 523891,
    unitLabel: 'FX Spot',
  },
  // Crypto
  {
    symbol: 'BTC/USD',
    name: 'Bitcoin / US Dollar',
    category: 'Crypto',
    basePrice: 67420.5,
    decimals: 2,
    volatility: 0.0014,
    seed: 634117,
    unitLabel: 'Digital Asset',
  },
  {
    symbol: 'ETH/USD',
    name: 'Ethereum / US Dollar',
    category: 'Crypto',
    basePrice: 3520.2,
    decimals: 2,
    volatility: 0.0016,
    seed: 741983,
    unitLabel: 'Digital Asset',
  },
  {
    symbol: 'SOL/USD',
    name: 'Solana / US Dollar',
    category: 'Crypto',
    basePrice: 148.65,
    decimals: 2,
    volatility: 0.002,
    seed: 852347,
    unitLabel: 'Digital Asset',
  },
  // Indices
  {
    symbol: 'NAS100',
    name: 'US Tech 100 Index',
    category: 'Indices',
    basePrice: 18412.4,
    decimals: 2,
    volatility: 0.00072,
    seed: 961211,
    unitLabel: 'Index',
  },
  {
    symbol: 'US30',
    name: 'US Wall Street 30',
    category: 'Indices',
    basePrice: 39185.0,
    decimals: 2,
    volatility: 0.00058,
    seed: 107423,
    unitLabel: 'Index',
  },
  {
    symbol: 'SPX500',
    name: 'US S&P 500 Index',
    category: 'Indices',
    basePrice: 5218.75,
    decimals: 2,
    volatility: 0.00062,
    seed: 118577,
    unitLabel: 'Index',
  },
  // Commodities
  {
    symbol: 'XAU/USD',
    name: 'Gold Spot / US Dollar',
    category: 'Commodities',
    basePrice: 2342.8,
    decimals: 2,
    volatility: 0.00065,
    seed: 129643,
    unitLabel: 'Precious Metal',
  },
  {
    symbol: 'XAG/USD',
    name: 'Silver Spot / US Dollar',
    category: 'Commodities',
    basePrice: 28.145,
    decimals: 3,
    volatility: 0.00095,
    seed: 138917,
    unitLabel: 'Precious Metal',
  },
];

export const ASSET_MAP: Record<string, AssetDefinition> = Object.fromEntries(
  ASSETS.map((a) => [a.symbol, a])
);

export const ASSET_CATEGORIES: AssetCategory[] = [
  'Forex',
  'Crypto',
  'Indices',
  'Commodities',
];

export const TIMEFRAMES: Timeframe[] = ['1m', '5m', '15m', '30m', '1h', '4h', '1D'];

export const TIMEFRAME_SECONDS: Record<Timeframe, number> = {
  '1m': 60,
  '5m': 300,
  '15m': 900,
  '30m': 1800,
  '1h': 3600,
  '4h': 14400,
  '1D': 86400,
};

export function getAsset(symbol: string): AssetDefinition {
  return ASSET_MAP[symbol] ?? ASSETS[0];
}

export function formatPrice(price: number, symbol: string): string {
  const asset = getAsset(symbol);
  if (!Number.isFinite(price)) return '—';
  return price.toLocaleString('en-US', {
    minimumFractionDigits: asset.decimals,
    maximumFractionDigits: asset.decimals,
  });
}

export function formatCurrency(value: number, showSign = false): string {
  if (!Number.isFinite(value)) return '$0.00';
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (value < 0) return `-$${formatted}`;
  if (showSign && value > 0) return `+$${formatted}`;
  return `$${formatted}`;
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return '0.00%';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function formatDurationLabel(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return rem === 0 ? `${mins}m` : `${mins}m ${rem}s`;
}

export function formatCountdown(msRemaining: number): string {
  const totalSec = Math.max(0, Math.ceil(msRemaining / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
