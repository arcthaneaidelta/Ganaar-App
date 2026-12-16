import React from 'react';
import { ASSETS, formatPercent, formatPrice } from '../../engine/assets';
import { useMarketQuotes } from '../../hooks/useMarketQuotes';

interface MarketTickerProps {
  onSelectAsset: (symbol: string) => void;
}

const TICKER_SYMBOLS = [
  'EUR/USD',
  'GBP/USD',
  'USD/JPY',
  'BTC/USD',
  'ETH/USD',
  'NAS100',
  'XAU/USD',
  'SPX500',
];

export const MarketTicker: React.FC<MarketTickerProps> = ({ onSelectAsset }) => {
  const quotes = useMarketQuotes();
  const items = TICKER_SYMBOLS.map((sym) => {
    const asset = ASSETS.find((a) => a.symbol === sym)!;
    const quote = quotes[sym];
    return { asset, quote };
  }).filter((item) => item.asset && item.quote);

  const renderStrip = (prefix: string) =>
    items.map(({ asset, quote }) => {
      const positive = quote.changePercent >= 0;
      return (
        <button
          key={`${prefix}-${asset.symbol}`}
          type="button"
          onClick={() => onSelectAsset(asset.symbol)}
          className="group inline-flex items-center gap-3 px-6 py-3 border-r border-borderLight hover:bg-surface transition-colors text-left shrink-0"
          title={`Open ${asset.symbol} in AUREL Terminal`}
        >
          <span className="text-xs font-medium tracking-[0.04em] text-charcoal group-hover:text-forest transition-colors">
            {asset.symbol}
          </span>
          <span className="text-xs tabular-nums-mono text-charcoal">
            {formatPrice(quote.price, asset.symbol)}
          </span>
          <span
            className={`text-[11px] tabular-nums-mono font-medium ${
              positive ? 'text-botanical' : 'text-brick'
            }`}
          >
            {positive ? '▲' : '▼'} {formatPercent(quote.changePercent)}
          </span>
        </button>
      );
    });

  return (
    <section
      aria-label="Simulated market ticker"
      className="relative border-y border-borderLight bg-stone/80 overflow-hidden"
    >
      <div className="flex items-center">
        <div className="hidden sm:flex items-center gap-2 px-5 py-3 bg-stone border-r border-borderLight z-10 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-botanical" />
          <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-slate whitespace-nowrap">
            Simulated Feed
          </span>
        </div>

        <div className="flex-1 overflow-hidden">
          <div className="animate-aurel-ticker">
            <div className="flex items-center">{renderStrip('a')}</div>
            <div className="flex items-center" aria-hidden="true">
              {renderStrip('b')}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
