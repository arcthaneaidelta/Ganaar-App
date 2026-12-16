import React, { useMemo } from 'react';
import { formatCurrency } from '../../engine/assets';
import { useAurelStore } from '../../store/useAurelStore';

interface AccountBalanceProps {
  compact?: boolean;
}

export const AccountBalance: React.FC<AccountBalanceProps> = ({ compact = false }) => {
  const availableBalance = useAurelStore((s) => s.availableBalance);
  const startingBalance = useAurelStore((s) => s.settings.startingBalance);
  const activeTrades = useAurelStore((s) => s.activeTrades);
  const completedTrades = useAurelStore((s) => s.completedTrades);

  const stats = useMemo(() => {
    const totalCompleted = completedTrades.length;
    const wins = completedTrades.filter((t) => t.outcome === 'WIN').length;
    const losses = completedTrades.filter((t) => t.outcome === 'LOSS').length;
    const totalPnL = completedTrades.reduce((acc, t) => acc + t.netProfit, 0);
    const totalInvested =
      completedTrades.reduce((acc, t) => acc + t.amount, 0) +
      activeTrades.reduce((acc, t) => acc + t.amount, 0);
    const winRate = totalCompleted > 0 ? (wins / totalCompleted) * 100 : 0;

    // Build chronological equity curve (cumulative P&L starting from 0)
    const chrono = [...completedTrades].sort((a, b) => a.settledAt - b.settledAt);
    const curve: number[] = [0];
    let running = 0;
    for (const t of chrono) {
      running += t.netProfit;
      curve.push(running);
    }

    return {
      totalCompleted,
      wins,
      losses,
      totalPnL,
      totalInvested,
      winRate,
      curve,
    };
  }, [completedTrades, activeTrades]);

  // SVG path for subtle P&L area chart
  const chartPaths = useMemo(() => {
    const pts = stats.curve;
    const w = 280;
    const h = 64;
    const padY = 8;

    if (pts.length <= 1) {
      return {
        line: `M 0 ${h / 2} L ${w} ${h / 2}`,
        area: `M 0 ${h / 2} L ${w} ${h / 2} L ${w} ${h} L 0 ${h} Z`,
        zeroY: h / 2,
      };
    }

    const minVal = Math.min(...pts, 0);
    const maxVal = Math.max(...pts, 0);
    const range = Math.max(1, maxVal - minVal);

    const coords = pts.map((v, i) => {
      const x = (i / (pts.length - 1)) * w;
      const y = padY + (1 - (v - minVal) / range) * (h - padY * 2);
      return { x, y };
    });

    const zeroY = padY + (1 - (0 - minVal) / range) * (h - padY * 2);
    const line = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const area = `${line} L ${w} ${h} L 0 ${h} Z`;

    return { line, area, zeroY };
  }, [stats.curve]);

  const pnlPositive = stats.totalPnL >= 0;

  return (
    <div
      className={`grid grid-cols-1 lg:grid-cols-12 gap-3 text-terminalText ${
        compact ? 'p-3' : 'p-4'
      }`}
    >
      {/* Metrics Grid */}
      <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-terminal border border-darkBorder bg-graphite p-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-terminalMuted">
            Available Balance
          </p>
          <p className="mt-1 tabular-nums-mono text-sm font-medium text-terminalText">
            {formatCurrency(availableBalance)}
          </p>
          <p className="mt-0.5 text-[10px] tabular-nums-mono text-terminalMuted">
            Start: {formatCurrency(startingBalance)}
          </p>
        </div>

        <div className="rounded-terminal border border-darkBorder bg-graphite p-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-terminalMuted">
            Session P&amp;L
          </p>
          <p
            className={`mt-1 tabular-nums-mono text-sm font-medium ${
              pnlPositive ? 'text-terminalBuy' : 'text-terminalSell'
            }`}
          >
            {formatCurrency(stats.totalPnL, true)}
          </p>
          <p className="mt-0.5 text-[10px] tabular-nums-mono text-terminalMuted">
            Invested: {formatCurrency(stats.totalInvested)}
          </p>
        </div>

        <div className="rounded-terminal border border-darkBorder bg-graphite p-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-terminalMuted">
            Win Rate
          </p>
          <p className="mt-1 tabular-nums-mono text-sm font-medium text-terminalText">
            {stats.winRate.toFixed(1)}%
          </p>
          <p className="mt-0.5 text-[10px] tabular-nums-mono text-terminalMuted">
            {stats.wins}W / {stats.losses}L
          </p>
        </div>

        <div className="rounded-terminal border border-darkBorder bg-graphite p-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-terminalMuted">
            Completed Trades
          </p>
          <p className="mt-1 tabular-nums-mono text-sm font-medium text-terminalText">
            {stats.totalCompleted}
          </p>
          <p className="mt-0.5 text-[10px] tabular-nums-mono text-terminalMuted">
            Active: {activeTrades.length}
          </p>
        </div>
      </div>

      {/* Subtle P&L Area Sparkline */}
      <div className="lg:col-span-4 rounded-terminal border border-darkBorder bg-graphite p-3 flex flex-col justify-between">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-terminalMuted">
          <span>Cumulative Session P&amp;L</span>
          <span
            className={`tabular-nums-mono font-medium ${
              pnlPositive ? 'text-terminalBuy' : 'text-terminalSell'
            }`}
          >
            {formatCurrency(stats.totalPnL, true)}
          </span>
        </div>

        <svg
          viewBox="0 0 280 64"
          className="w-full h-14 mt-1 overflow-visible"
          preserveAspectRatio="none"
          aria-label="Session profit and loss curve"
        >
          <defs>
            <linearGradient id="aurel-pnl-fill" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={pnlPositive ? '#82A58A' : '#C0837C'}
                stopOpacity="0.28"
              />
              <stop
                offset="100%"
                stopColor={pnlPositive ? '#82A58A' : '#C0837C'}
                stopOpacity="0.02"
              />
            </linearGradient>
          </defs>
          <line
            x1="0"
            y1={chartPaths.zeroY}
            x2="280"
            y2={chartPaths.zeroY}
            stroke="#39433D"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
          <path d={chartPaths.area} fill="url(#aurel-pnl-fill)" />
          <path
            d={chartPaths.line}
            fill="none"
            stroke={pnlPositive ? '#82A58A' : '#C0837C'}
            strokeWidth="1.6"
          />
        </svg>
      </div>
    </div>
  );
};
