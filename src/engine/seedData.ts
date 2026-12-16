import type { CompletedTrade } from '../types/trading';

export const DEFAULT_STARTING_BALANCE = 10000;
export const DEFAULT_PAYOUT_PERCENT = 85;

/**
 * Deterministic demonstration session history so the terminal never opens empty.
 * Net P&L across these 6 trades:
 * +85.00 + 42.50 - 50.00 + 127.50 - 25.00 + 21.25 = +$201.25
 * Initial available balance = 10000 + 201.25 = $10,201.25 (exact reconciliation).
 */
export function createSeededTrades(): CompletedTrade[] {
  const now = Date.now();
  const min = 60 * 1000;

  return [
    {
      id: 'demo-trade-06',
      symbol: 'EUR/USD',
      direction: 'BUY',
      amount: 25,
      payoutPercent: 85,
      entryPrice: 1.08384,
      exitPrice: 1.08446,
      entryTime: now - 14 * min,
      settledAt: now - 13 * min,
      durationSeconds: 60,
      outcome: 'WIN',
      netProfit: 21.25,
      returnAmount: 46.25,
      isDemoSeed: true,
    },
    {
      id: 'demo-trade-05',
      symbol: 'BTC/USD',
      direction: 'SELL',
      amount: 25,
      payoutPercent: 85,
      entryPrice: 67310.4,
      exitPrice: 67395.2,
      entryTime: now - 29 * min,
      settledAt: now - 27 * min,
      durationSeconds: 120,
      outcome: 'LOSS',
      netProfit: -25,
      returnAmount: 0,
      isDemoSeed: true,
    },
    {
      id: 'demo-trade-04',
      symbol: 'XAU/USD',
      direction: 'BUY',
      amount: 150,
      payoutPercent: 85,
      entryPrice: 2338.15,
      exitPrice: 2341.9,
      entryTime: now - 52 * min,
      settledAt: now - 47 * min,
      durationSeconds: 300,
      outcome: 'WIN',
      netProfit: 127.5,
      returnAmount: 277.5,
      isDemoSeed: true,
    },
    {
      id: 'demo-trade-03',
      symbol: 'USD/JPY',
      direction: 'BUY',
      amount: 50,
      payoutPercent: 85,
      entryPrice: 149.915,
      exitPrice: 149.842,
      entryTime: now - 78 * min,
      settledAt: now - 77.5 * min,
      durationSeconds: 30,
      outcome: 'LOSS',
      netProfit: -50,
      returnAmount: 0,
      isDemoSeed: true,
    },
    {
      id: 'demo-trade-02',
      symbol: 'GBP/USD',
      direction: 'SELL',
      amount: 50,
      payoutPercent: 85,
      entryPrice: 1.27265,
      exitPrice: 1.27192,
      entryTime: now - 104 * min,
      settledAt: now - 102 * min,
      durationSeconds: 120,
      outcome: 'WIN',
      netProfit: 42.5,
      returnAmount: 92.5,
      isDemoSeed: true,
    },
    {
      id: 'demo-trade-01',
      symbol: 'NAS100',
      direction: 'BUY',
      amount: 100,
      payoutPercent: 85,
      entryPrice: 18368.2,
      exitPrice: 18404.8,
      entryTime: now - 135 * min,
      settledAt: now - 130 * min,
      durationSeconds: 300,
      outcome: 'WIN',
      netProfit: 85,
      returnAmount: 185,
      isDemoSeed: true,
    },
  ];
}
