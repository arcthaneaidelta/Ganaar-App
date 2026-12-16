import { create } from 'zustand';
import { formatCurrency, formatPrice } from '../engine/assets';
import { marketEngine } from '../engine/marketSimulation';
import {
  createSeededTrades,
  DEFAULT_PAYOUT_PERCENT,
  DEFAULT_STARTING_BALANCE,
} from '../engine/seedData';
import { playTradeSound } from '../engine/sound';
import type {
  ActiveTrade,
  AppView,
  ChartType,
  CompletedTrade,
  ConfirmationState,
  SessionSettings,
  TerminalTab,
  Timeframe,
  ToastNotification,
  TradeDirection,
  TradeDurationSeconds,
  TradeOutcome,
} from '../types/trading';

const STORAGE_KEY = 'aurel_terminal_state_v1';
const STORAGE_VERSION = 1;

export const DEFAULT_SETTINGS: SessionSettings = {
  startingBalance: DEFAULT_STARTING_BALANCE,
  payoutPercent: DEFAULT_PAYOUT_PERCENT,
  defaultTimeframe: '5m',
  defaultChartType: 'candlestick',
  showGrid: true,
  showVolume: true,
  showCrosshair: true,
  indicators: {
    sma: true,
    ema: false,
    bollinger: false,
  },
  density: 'comfortable',
  preferFullscreen: false,
  soundEffects: false,
  reducedMotion: false,
};

interface PersistedPayload {
  version: number;
  selectedSymbol: string;
  timeframe: Timeframe;
  chartType: ChartType;
  availableBalance: number;
  activeTrades: ActiveTrade[];
  completedTrades: CompletedTrade[];
  settings: SessionSettings;
}

function computeSeededInitialState() {
  const completedTrades = createSeededTrades();
  const netSeededPnL = completedTrades.reduce((acc, t) => acc + t.netProfit, 0);
  return {
    selectedSymbol: 'EUR/USD',
    timeframe: DEFAULT_SETTINGS.defaultTimeframe,
    chartType: DEFAULT_SETTINGS.defaultChartType,
    availableBalance: Number((DEFAULT_STARTING_BALANCE + netSeededPnL).toFixed(2)),
    activeTrades: [] as ActiveTrade[],
    completedTrades,
    settings: { ...DEFAULT_SETTINGS, indicators: { ...DEFAULT_SETTINGS.indicators } },
  };
}

function loadPersistedState(): Omit<PersistedPayload, 'version'> {
  if (typeof window === 'undefined') {
    return computeSeededInitialState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return computeSeededInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedPayload>;
    if (parsed.version !== STORAGE_VERSION) {
      return computeSeededInitialState();
    }
    const mergedSettings: SessionSettings = {
      ...DEFAULT_SETTINGS,
      ...(parsed.settings ?? {}),
      indicators: {
        ...DEFAULT_SETTINGS.indicators,
        ...(parsed.settings?.indicators ?? {}),
      },
    };
    return {
      selectedSymbol: parsed.selectedSymbol || 'EUR/USD',
      timeframe: parsed.timeframe || mergedSettings.defaultTimeframe,
      chartType: parsed.chartType || mergedSettings.defaultChartType,
      availableBalance:
        typeof parsed.availableBalance === 'number' && Number.isFinite(parsed.availableBalance)
          ? parsed.availableBalance
          : mergedSettings.startingBalance,
      activeTrades: Array.isArray(parsed.activeTrades) ? parsed.activeTrades : [],
      completedTrades: Array.isArray(parsed.completedTrades) ? parsed.completedTrades : [],
      settings: mergedSettings,
    };
  } catch {
    return computeSeededInitialState();
  }
}

function savePersistedState(state: Omit<PersistedPayload, 'version'>): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: PersistedPayload = {
      version: STORAGE_VERSION,
      selectedSymbol: state.selectedSymbol,
      timeframe: state.timeframe,
      chartType: state.chartType,
      availableBalance: state.availableBalance,
      activeTrades: state.activeTrades,
      completedTrades: state.completedTrades,
      settings: state.settings,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

const settlingTradeIds = new Set<string>();

interface AurelStore {
  // Navigation & UI
  view: AppView;
  isTransitioning: boolean;
  transitionMode: 'initial' | 'launch-terminal';
  activeTab: TerminalTab;
  settingsOpen: boolean;
  selectedHistoryTradeId: string | null;
  marketResetCounter: number;

  // Trading Workspace State
  selectedSymbol: string;
  timeframe: Timeframe;
  chartType: ChartType;
  availableBalance: number;
  activeTrades: ActiveTrade[];
  completedTrades: CompletedTrade[];
  settings: SessionSettings;

  // Feedback
  toasts: ToastNotification[];
  confirmation: ConfirmationState | null;

  // Actions
  finishInitialLoad: () => void;
  launchTerminal: (symbol?: string) => void;
  exitTerminal: () => void;
  setActiveTab: (tab: TerminalTab) => void;
  setSettingsOpen: (open: boolean) => void;
  setSelectedHistoryTradeId: (id: string | null) => void;

  setSelectedSymbol: (symbol: string) => void;
  setTimeframe: (tf: Timeframe) => void;
  setChartType: (type: ChartType) => void;
  toggleIndicator: (key: keyof SessionSettings['indicators']) => void;

  placeTrade: (params: {
    symbol: string;
    direction: TradeDirection;
    amount: number;
    durationSeconds: TradeDurationSeconds;
  }) => { ok: boolean; error?: string; trade?: ActiveTrade };
  settleExpiredTrades: () => void;

  updateSettings: (partial: Partial<SessionSettings>, silent?: boolean) => void;
  setStartingBalance: (amount: number) => void;
  resetAccountBalance: () => void;
  clearHistory: () => void;
  resetSession: () => void;
  resetMarketData: () => void;
  restoreDefaults: () => void;

  pushToast: (toast: Omit<ToastNotification, 'id' | 'createdAt'>) => void;
  dismissToast: (id: string) => void;
  openConfirmation: (config: Omit<ConfirmationState, 'isOpen'>) => void;
  closeConfirmation: () => void;
}

const initial = loadPersistedState();

function persistFromState(s: AurelStore) {
  savePersistedState({
    selectedSymbol: s.selectedSymbol,
    timeframe: s.timeframe,
    chartType: s.chartType,
    availableBalance: s.availableBalance,
    activeTrades: s.activeTrades,
    completedTrades: s.completedTrades,
    settings: s.settings,
  });
}

export const useAurelStore = create<AurelStore>((set, get) => ({
  view: 'landing',
  isTransitioning: true,
  transitionMode: 'initial',
  activeTab: 'workspace',
  settingsOpen: false,
  selectedHistoryTradeId: null,
  marketResetCounter: 0,

  ...initial,

  toasts: [],
  confirmation: null,

  finishInitialLoad: () => {
    set({ isTransitioning: false });
    get().settleExpiredTrades();
  },

  launchTerminal: (symbol?: string) => {
    if (symbol) {
      set({ selectedSymbol: symbol });
      persistFromState(get());
    }
    set({
      isTransitioning: true,
      transitionMode: 'launch-terminal',
      view: 'terminal',
      activeTab: 'workspace',
    });
  },

  exitTerminal: () => {
    const { activeTrades, openConfirmation } = get();
    if (activeTrades.length > 0) {
      openConfirmation({
        title: 'Return to overview?',
        description: `You currently have ${activeTrades.length} active simulated ${
          activeTrades.length === 1 ? 'position' : 'positions'
        }. Your session and countdowns will remain saved locally.`,
        confirmLabel: 'Exit Terminal',
        cancelLabel: 'Stay in Terminal',
        destructive: false,
        onConfirm: () => {
          set({ view: 'landing', settingsOpen: false });
        },
      });
    } else {
      set({ view: 'landing', settingsOpen: false });
    }
  },

  setActiveTab: (tab) => set({ activeTab: tab }),
  setSettingsOpen: (open) => set({ settingsOpen: open }),
  setSelectedHistoryTradeId: (id) => set({ selectedHistoryTradeId: id }),

  setSelectedSymbol: (symbol) => {
    set({ selectedSymbol: symbol });
    persistFromState(get());
  },

  setTimeframe: (timeframe) => {
    set({ timeframe });
    persistFromState(get());
  },

  setChartType: (chartType) => {
    set({ chartType });
    persistFromState(get());
  },

  toggleIndicator: (key) => {
    const current = get().settings;
    const nextSettings: SessionSettings = {
      ...current,
      indicators: {
        ...current.indicators,
        [key]: !current.indicators[key],
      },
    };
    set({ settings: nextSettings });
    persistFromState(get());
  },

  placeTrade: ({ symbol, direction, amount, durationSeconds }) => {
    const state = get();
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, error: 'Enter a valid trade amount greater than $0.' };
    }
    if (amount < 1) {
      return { ok: false, error: 'Minimum simulated trade amount is $1.00.' };
    }
    if (amount > state.availableBalance) {
      return { ok: false, error: 'Insufficient available balance for this position.' };
    }

    const entryPrice = marketEngine.getPrice(symbol);
    const now = Date.now();
    const trade: ActiveTrade = {
      id: `trd-${now}-${Math.random().toString(36).slice(2, 7)}`,
      symbol,
      direction,
      amount: Number(amount.toFixed(2)),
      payoutPercent: state.settings.payoutPercent,
      entryPrice,
      entryTime: now,
      expiresAt: now + durationSeconds * 1000,
      durationSeconds,
    };

    const nextBalance = Number((state.availableBalance - trade.amount).toFixed(2));
    set({
      availableBalance: nextBalance,
      activeTrades: [trade, ...state.activeTrades],
    });
    persistFromState(get());

    playTradeSound('place', state.settings.soundEffects);

    state.pushToast({
      title: 'TRADE PLACED',
      subtitle: `${symbol} · ${direction} · ${formatCurrency(trade.amount)}`,
      detail: `Entry price: ${formatPrice(entryPrice, symbol)}`,
      tone: 'neutral',
    });

    return { ok: true, trade };
  },

  settleExpiredTrades: () => {
    const state = get();
    if (state.activeTrades.length === 0) return;

    const now = Date.now();
    const expired = state.activeTrades.filter(
      (t) => t.expiresAt <= now && !settlingTradeIds.has(t.id)
    );
    if (expired.length === 0) return;

    for (const t of expired) {
      settlingTradeIds.add(t.id);
    }

    let balanceDelta = 0;
    const newlyCompleted: CompletedTrade[] = [];
    const settledIds = new Set<string>();

    for (const trade of expired) {
      const exitPrice = marketEngine.getPrice(trade.symbol);
      let outcome: TradeOutcome;
      if (exitPrice === trade.entryPrice) {
        outcome = 'DRAW';
      } else if (trade.direction === 'BUY') {
        outcome = exitPrice > trade.entryPrice ? 'WIN' : 'LOSS';
      } else {
        outcome = exitPrice < trade.entryPrice ? 'WIN' : 'LOSS';
      }

      let returnAmount = 0;
      let netProfit = -trade.amount;
      if (outcome === 'WIN') {
        netProfit = Number((trade.amount * (trade.payoutPercent / 100)).toFixed(2));
        returnAmount = Number((trade.amount + netProfit).toFixed(2));
      } else if (outcome === 'DRAW') {
        netProfit = 0;
        returnAmount = trade.amount;
      }

      balanceDelta += returnAmount;
      settledIds.add(trade.id);

      newlyCompleted.push({
        id: trade.id,
        symbol: trade.symbol,
        direction: trade.direction,
        amount: trade.amount,
        payoutPercent: trade.payoutPercent,
        entryPrice: trade.entryPrice,
        exitPrice,
        entryTime: trade.entryTime,
        settledAt: now,
        durationSeconds: trade.durationSeconds,
        outcome,
        netProfit,
        returnAmount,
      });
    }

    set((prev) => ({
      availableBalance: Number((prev.availableBalance + balanceDelta).toFixed(2)),
      activeTrades: prev.activeTrades.filter((t) => !settledIds.has(t.id)),
      completedTrades: [...newlyCompleted, ...prev.completedTrades],
    }));
    persistFromState(get());

    const soundEnabled = get().settings.soundEffects;
    for (const completed of newlyCompleted) {
      settlingTradeIds.delete(completed.id);
      if (completed.outcome === 'WIN') {
        playTradeSound('win', soundEnabled);
        get().pushToast({
          title: 'TRADE COMPLETED',
          subtitle: `Winning trade · ${completed.symbol} (${completed.direction})`,
          detail: `Net profit: ${formatCurrency(completed.netProfit, true)}`,
          tone: 'positive',
        });
      } else if (completed.outcome === 'LOSS') {
        playTradeSound('loss', soundEnabled);
        get().pushToast({
          title: 'TRADE COMPLETED',
          subtitle: `Losing trade · ${completed.symbol} (${completed.direction})`,
          detail: `Net result: ${formatCurrency(completed.netProfit)}`,
          tone: 'negative',
        });
      } else {
        get().pushToast({
          title: 'TRADE COMPLETED',
          subtitle: `Neutral settlement · ${completed.symbol}`,
          detail: `Entry equals exit — ${formatCurrency(completed.amount)} returned`,
          tone: 'neutral',
        });
      }
    }
  },

  updateSettings: (partial, silent = false) => {
    const current = get().settings;
    const next: SessionSettings = {
      ...current,
      ...partial,
      indicators: partial.indicators
        ? { ...current.indicators, ...partial.indicators }
        : current.indicators,
    };
    set({
      settings: next,
      ...(partial.defaultTimeframe ? { timeframe: partial.defaultTimeframe } : {}),
      ...(partial.defaultChartType ? { chartType: partial.defaultChartType } : {}),
    });
    persistFromState(get());

    if (!silent) {
      get().pushToast({
        title: 'SETTINGS SAVED',
        subtitle: 'Local terminal preferences updated.',
        tone: 'neutral',
      });
    }
  },

  setStartingBalance: (amount) => {
    const clean = Math.max(100, Math.min(10000000, Number(amount.toFixed(2))));
    const state = get();
    const completedPnL = state.completedTrades.reduce((acc, t) => acc + t.netProfit, 0);
    const activeInvested = state.activeTrades.reduce((acc, t) => acc + t.amount, 0);
    const nextAvailable = Math.max(0, Number((clean + completedPnL - activeInvested).toFixed(2)));

    set({
      availableBalance: nextAvailable,
      settings: {
        ...state.settings,
        startingBalance: clean,
      },
    });
    persistFromState(get());
    get().pushToast({
      title: 'STARTING BALANCE UPDATED',
      subtitle: `Base balance set to ${formatCurrency(clean)}`,
      detail: `Available balance reconciled to ${formatCurrency(nextAvailable)}`,
      tone: 'neutral',
    });
  },

  resetAccountBalance: () => {
    const state = get();
    set({
      availableBalance: state.settings.startingBalance,
      activeTrades: [],
      completedTrades: [],
    });
    persistFromState(get());
    get().pushToast({
      title: 'ACCOUNT RESET',
      subtitle: `Balance restored to ${formatCurrency(state.settings.startingBalance)}`,
      tone: 'neutral',
    });
  },

  clearHistory: () => {
    const state = get();
    const activeInvested = state.activeTrades.reduce((acc, t) => acc + t.amount, 0);
    const reconciledBalance = Math.max(
      0,
      Number((state.settings.startingBalance - activeInvested).toFixed(2))
    );
    set({
      completedTrades: [],
      availableBalance: reconciledBalance,
      selectedHistoryTradeId: null,
    });
    persistFromState(get());
    get().pushToast({
      title: 'HISTORY CLEARED',
      subtitle: 'Completed trades removed and balance reconciled.',
      tone: 'neutral',
    });
  },

  resetSession: () => {
    const state = get();
    set({
      availableBalance: state.settings.startingBalance,
      activeTrades: [],
      completedTrades: [],
      selectedHistoryTradeId: null,
    });
    persistFromState(get());
    get().pushToast({
      title: 'SESSION RESET',
      subtitle: 'All positions cleared and balance restored.',
      tone: 'neutral',
    });
  },

  resetMarketData: () => {
    marketEngine.resetMarketData();
    set((s) => ({ marketResetCounter: s.marketResetCounter + 1 }));
    get().pushToast({
      title: 'SIMULATED FEED RESET',
      subtitle: 'Historical candles and price paths regenerated.',
      tone: 'neutral',
    });
  },

  restoreDefaults: () => {
    const seeded = computeSeededInitialState();
    set({
      ...seeded,
      selectedHistoryTradeId: null,
    });
    persistFromState(get());
    get().pushToast({
      title: 'DEFAULTS RESTORED',
      subtitle: 'Configuration and demonstration session restored.',
      tone: 'neutral',
    });
  },

  pushToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const entry: ToastNotification = {
      ...toast,
      id,
      createdAt: Date.now(),
    };
    set((prev) => ({
      toasts: [entry, ...prev.toasts].slice(0, 4),
    }));
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        get().dismissToast(id);
      }, 4200);
    }
  },

  dismissToast: (id) => {
    set((prev) => ({
      toasts: prev.toasts.filter((t) => t.id !== id),
    }));
  },

  openConfirmation: (config) => {
    set({
      confirmation: {
        ...config,
        isOpen: true,
      },
    });
  },

  closeConfirmation: () => {
    set({ confirmation: null });
  },
}));
