import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';
import { formatFCFA } from '@/utils/format';

export const MarketTicker: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { marketPrices, language } = useGanaar();
  const items = [...marketPrices, ...marketPrices, ...marketPrices, ...marketPrices];

  return (
    <div
      className={`w-full overflow-hidden border-y border-border ${
        compact ? 'bg-cream/90 py-2' : 'bg-forest-deep text-ivory py-3'
      }`}
    >
      <div className="flex items-center">
        <div
          className={`shrink-0 px-4 sm:px-6 flex items-center gap-2 z-10 border-r ${
            compact
              ? 'bg-cream border-border text-forest'
              : 'bg-forest-deep border-ivory/15 text-sand'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] whitespace-nowrap">
            {language === 'fr' ? 'Cours · Données de démonstration' : 'Prices · Demo Data'}
          </span>
        </div>

        <div className="flex-1 overflow-hidden">
          <div className="flex items-center gap-8 sm:gap-12 w-max animate-ticker ticker-track pl-6">
            {items.map((item, idx) => {
              const diff = item.pricePerKg - item.previousPricePerKg;
              const pct = item.previousPricePerKg
                ? ((diff / item.previousPricePerKg) * 100).toFixed(1)
                : '0.0';
              return (
                <div
                  key={`${item.id}-${idx}`}
                  className="inline-flex items-center gap-3 text-xs sm:text-sm whitespace-nowrap"
                >
                  <span className={compact ? 'font-semibold text-forest' : 'font-semibold text-ivory'}>
                    {item.type}
                  </span>
                  <span className={compact ? 'font-mono text-charcoal' : 'font-mono text-sand-light'}>
                    {formatFCFA(item.pricePerKg)}/kg
                  </span>
                  <span
                    className={`inline-flex items-center gap-0.5 text-[11px] font-medium ${
                      item.trend === 'up'
                        ? 'text-success'
                        : item.trend === 'down'
                          ? 'text-error'
                          : compact
                            ? 'text-muted'
                            : 'text-ivory/60'
                    }`}
                  >
                    {item.trend === 'up' && <TrendingUp className="w-3 h-3" />}
                    {item.trend === 'down' && <TrendingDown className="w-3 h-3" />}
                    {item.trend === 'stable' && <Minus className="w-3 h-3" />}
                    {diff > 0 ? `+${pct}%` : `${pct}%`}
                  </span>
                  <span className={compact ? 'text-muted text-xs' : 'text-ivory/55 text-xs'}>
                    · {item.availableStock} {language === 'fr' ? 'oiseaux' : 'birds'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
