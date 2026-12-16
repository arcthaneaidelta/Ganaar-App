export type AssetCategory = 'Forex' | 'Crypto' | 'Indices' | 'Commodities';

export interface AssetDefinition {
  symbol: string;
  name: string;
  category: AssetCategory;
  basePrice: number;
  decimals: number;
  volatility: number; // per-minute relative std dev
  seed: number;
  unitLabel: string;
}

export interface AssetQuote {
  symbol: string;
  price: number;
  open24h: number;
  changePercent: number;
  high24h: number;
  low24h: number;
  timestamp: number;
}

export type Timeframe = '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1D';

export interface Candle {
  time: number; // Unix timestamp in seconds (UTC)
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type ChartType = 'candlestick' | 'line' | 'area';

export interface ChartIndicators {
  sma: boolean;
  ema: boolean;
  bollinger: boolean;
}

export type TradeDirection = 'BUY' | 'SELL';

export type TradeDurationSeconds = 30 | 60 | 120 | 300;

export type TradeOutcome = 'WIN' | 'LOSS' | 'DRAW';

export interface ActiveTrade {
  id: string;
  symbol: string;
  direction: TradeDirection;
  amount: number;
  payoutPercent: number;
  entryPrice: number;
  entryTime: number; // ms epoch
  expiresAt: number; // ms epoch
  durationSeconds: TradeDurationSeconds;
}

export interface CompletedTrade {
  id: string;
  symbol: string;
  direction: TradeDirection;
  amount: number;
  payoutPercent: number;
  entryPrice: number;
  exitPrice: number;
  entryTime: number; // ms epoch
  settledAt: number; // ms epoch
  durationSeconds: TradeDurationSeconds;
  outcome: TradeOutcome;
  netProfit: number; // positive for win, negative for loss, 0 for draw
  returnAmount: number; // amount returned to balance
  isDemoSeed?: boolean;
}

export type DensityMode = 'comfortable' | 'compact';

export interface SessionSettings {
  startingBalance: number;
  payoutPercent: number;
  defaultTimeframe: Timeframe;
  defaultChartType: ChartType;
  showGrid: boolean;
  showVolume: boolean;
  showCrosshair: boolean;
  indicators: ChartIndicators;
  density: DensityMode;
  preferFullscreen: boolean;
  soundEffects: boolean;
  reducedMotion: boolean;
}

export type AppView = 'landing' | 'terminal';
export type TerminalTab = 'workspace' | 'markets' | 'active' | 'history' | 'settings';

export interface ToastNotification {
  id: string;
  title: string;
  subtitle?: string;
  detail?: string;
  tone: 'neutral' | 'positive' | 'negative';
  createdAt: number;
}

export interface ConfirmationState {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
}
