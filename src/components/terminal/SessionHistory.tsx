import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpDown,
  ArrowUpRight,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  formatCurrency,
  formatDurationLabel,
  formatPrice,
} from '../../engine/assets';
import { useAurelStore } from '../../store/useAurelStore';
import type { CompletedTrade, TradeDirection, TradeOutcome } from '../../types/trading';

interface SessionHistoryProps {
  compact?: boolean;
}

export const SessionHistory: React.FC<SessionHistoryProps> = ({ compact = false }) => {
  const completedTrades = useAurelStore((s) => s.completedTrades);
  const clearHistory = useAurelStore((s) => s.clearHistory);
  const openConfirmation = useAurelStore((s) => s.openConfirmation);

  const [search, setSearch] = useState('');
  const [directionFilter, setDirectionFilter] = useState<'ALL' | TradeDirection>('ALL');
  const [resultFilter, setResultFilter] = useState<'ALL' | TradeOutcome>('ALL');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [selectedTrade, setSelectedTrade] = useState<CompletedTrade | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return completedTrades
      .filter((t) => {
        if (directionFilter !== 'ALL' && t.direction !== directionFilter) return false;
        if (resultFilter !== 'ALL' && t.outcome !== resultFilter) return false;
        if (q && !t.symbol.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) =>
        sortOrder === 'newest' ? b.settledAt - a.settledAt : a.settledAt - b.settledAt
      );
  }, [completedTrades, search, directionFilter, resultFilter, sortOrder]);

  const handleClear = () => {
    openConfirmation({
      title: 'Clear session history?',
      description:
        'All completed simulated trades will be removed and your available balance will be reconciled to your starting balance.',
      confirmLabel: 'Clear History',
      destructive: true,
      onConfirm: clearHistory,
    });
  };

  return (
    <div className="flex flex-col h-full text-terminalText">
      {/* Filter bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b border-darkBorder ${
          compact ? 'px-3 py-2' : 'p-4'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-terminalMuted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter asset..."
              className="h-8 w-40 pl-8 pr-2.5 rounded-terminal border border-darkBorder bg-graphite text-xs text-terminalText placeholder:text-terminalMuted/70 focus:outline-none focus:border-sage/50"
            />
          </div>

          <select
            aria-label="Filter by direction"
            value={directionFilter}
            onChange={(e) =>
              setDirectionFilter(e.target.value as 'ALL' | TradeDirection)
            }
            className="h-8 px-2.5 rounded-terminal border border-darkBorder bg-graphite text-xs text-terminalText focus:outline-none focus:border-sage/50"
          >
            <option value="ALL">All Directions</option>
            <option value="BUY">Buy Only</option>
            <option value="SELL">Sell Only</option>
          </select>

          <select
            aria-label="Filter by outcome"
            value={resultFilter}
            onChange={(e) => setResultFilter(e.target.value as 'ALL' | TradeOutcome)}
            className="h-8 px-2.5 rounded-terminal border border-darkBorder bg-graphite text-xs text-terminalText focus:outline-none focus:border-sage/50"
          >
            <option value="ALL">All Results</option>
            <option value="WIN">Winning</option>
            <option value="LOSS">Losing</option>
            <option value="DRAW">Neutral</option>
          </select>

          <button
            type="button"
            onClick={() =>
              setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))
            }
            className="h-8 px-2.5 rounded-terminal border border-darkBorder bg-graphite text-xs text-terminalMuted hover:text-terminalText inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowUpDown className="w-3 h-3" />
            {sortOrder === 'newest' ? 'Newest' : 'Oldest'}
          </button>
        </div>

        {completedTrades.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="h-8 px-2.5 rounded-terminal border border-darkBorder bg-graphite text-xs text-terminalMuted hover:text-terminalSell hover:border-terminalSell/40 inline-flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear History
          </button>
        )}
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto terminal-scroll">
        {filtered.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <p className="text-xs text-terminalMuted">
              {completedTrades.length === 0
                ? 'No completed simulated trades yet.'
                : 'No completed trades match the selected filters.'}
            </p>
            <p className="mt-1 text-[11px] text-terminalMuted/70">
              Completed positions appear here automatically after countdown settlement.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-darkBorder bg-graphite/70 text-[10px] uppercase tracking-[0.14em] text-terminalMuted">
                <th className="py-2.5 px-3 font-medium">Asset</th>
                <th className="py-2.5 px-3 font-medium">Direction</th>
                <th className="py-2.5 px-3 font-medium text-right">Entry</th>
                <th className="py-2.5 px-3 font-medium text-right">Exit</th>
                <th className="py-2.5 px-3 font-medium text-right">Amount</th>
                <th className="py-2.5 px-3 font-medium text-right">Duration</th>
                <th className="py-2.5 px-3 font-medium text-right">Result</th>
                <th className="py-2.5 px-3 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-darkBorder/60 text-xs">
              {filtered.map((trade) => {
                const isBuy = trade.direction === 'BUY';
                const isWin = trade.outcome === 'WIN';
                const isLoss = trade.outcome === 'LOSS';
                return (
                  <tr
                    key={trade.id}
                    onClick={() => setSelectedTrade(trade)}
                    className="hover:bg-terminalHover/60 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-terminalText">
                          {trade.symbol}
                        </span>
                        {trade.isDemoSeed && (
                          <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-graphite border border-darkBorder text-terminalMuted">
                            Demo
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-flex items-center gap-0.5 text-[11px] font-medium ${
                          isBuy ? 'text-terminalBuy' : 'text-terminalSell'
                        }`}
                      >
                        {isBuy ? (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowDownRight className="w-3.5 h-3.5" />
                        )}
                        {trade.direction}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums-mono text-terminalText">
                      {formatPrice(trade.entryPrice, trade.symbol)}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums-mono text-terminalText">
                      {formatPrice(trade.exitPrice, trade.symbol)}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums-mono text-terminalText">
                      {formatCurrency(trade.amount)}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums-mono text-terminalMuted">
                      {formatDurationLabel(trade.durationSeconds)}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right tabular-nums-mono font-medium ${
                        isWin
                          ? 'text-terminalBuy'
                          : isLoss
                          ? 'text-terminalSell'
                          : 'text-terminalMuted'
                      }`}
                    >
                      {formatCurrency(trade.netProfit, true)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <span className="inline-block px-2 py-0.5 rounded bg-graphite border border-darkBorder text-[10px] uppercase tracking-wider text-terminalMuted">
                        Completed
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Trade Lifecycle Detail Modal */}
      {selectedTrade && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4"
          onClick={() => setSelectedTrade(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-control border border-darkBorder bg-charcoalGreen text-terminalText shadow-terminal overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-darkBorder flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-terminalMuted">
                  Simulated Trade Record
                </p>
                <h3 className="mt-0.5 text-sm font-medium text-terminalText">
                  {selectedTrade.symbol} · {selectedTrade.direction}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTrade(null)}
                aria-label="Close details"
                className="p-1 text-terminalMuted hover:text-terminalText"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-darkBorder/60">
                <span className="text-terminalMuted">Outcome</span>
                <span
                  className={`font-medium uppercase tracking-wider ${
                    selectedTrade.outcome === 'WIN'
                      ? 'text-terminalBuy'
                      : selectedTrade.outcome === 'LOSS'
                      ? 'text-terminalSell'
                      : 'text-terminalMuted'
                  }`}
                >
                  {selectedTrade.outcome} ({formatCurrency(selectedTrade.netProfit, true)})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-terminalMuted">Entry Price</span>
                <span className="tabular-nums-mono">
                  {formatPrice(selectedTrade.entryPrice, selectedTrade.symbol)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-terminalMuted">Settlement Price</span>
                <span className="tabular-nums-mono">
                  {formatPrice(selectedTrade.exitPrice, selectedTrade.symbol)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-terminalMuted">Stake / Payout Rate</span>
                <span className="tabular-nums-mono">
                  {formatCurrency(selectedTrade.amount)} · {selectedTrade.payoutPercent}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-terminalMuted">Total Returned</span>
                <span className="tabular-nums-mono">
                  {formatCurrency(selectedTrade.returnAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-terminalMuted">Duration</span>
                <span className="tabular-nums-mono">
                  {formatDurationLabel(selectedTrade.durationSeconds)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-darkBorder/60">
                <span className="text-terminalMuted">Opened</span>
                <span className="tabular-nums-mono text-terminalMuted">
                  {new Date(selectedTrade.entryTime).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-terminalMuted">Settled</span>
                <span className="tabular-nums-mono text-terminalMuted">
                  {new Date(selectedTrade.settledAt).toLocaleString()}
                </span>
              </div>
              {selectedTrade.isDemoSeed && (
                <p className="pt-2 text-[11px] text-terminalMuted bg-graphite p-2.5 rounded-terminal border border-darkBorder">
                  This record is part of the initial deterministic demonstration seed data.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
