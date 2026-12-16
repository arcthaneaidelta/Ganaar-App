import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import {
  ASSETS,
  ASSET_CATEGORIES,
  formatPercent,
  formatPrice,
  getAsset,
} from '../../engine/assets';
import { useMarketQuotes } from '../../hooks/useMarketQuotes';
import type { AssetCategory } from '../../types/trading';

interface AssetSelectorProps {
  selectedSymbol: string;
  onSelect: (symbol: string) => void;
  compact?: boolean;
}

export const AssetSelector: React.FC<AssetSelectorProps> = ({
  selectedSymbol,
  onSelect,
  compact = false,
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | AssetCategory>('All');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const quotes = useMarketQuotes();
  const currentAsset = getAsset(selectedSymbol);
  const currentQuote = quotes[selectedSymbol];

  useEffect(() => {
    if (!open) return;
    window.setTimeout(() => inputRef.current?.focus(), 20);

    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ASSETS.filter((asset) => {
      if (category !== 'All' && asset.category !== category) return false;
      if (!q) return true;
      return (
        asset.symbol.toLowerCase().includes(q) ||
        asset.name.toLowerCase().includes(q) ||
        asset.category.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  const positive = (currentQuote?.changePercent ?? 0) >= 0;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={`inline-flex items-center gap-2.5 rounded-terminal border border-darkBorder bg-graphite hover:border-sage/50 transition-colors ${
          compact ? 'h-9 px-2.5' : 'h-9 px-3'
        }`}
      >
        <div className="text-left leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium tracking-wide text-terminalText">
              {currentAsset.symbol}
            </span>
            <span className="hidden sm:inline text-[10px] text-terminalMuted">
              {currentAsset.category}
            </span>
          </div>
        </div>

        {currentQuote && (
          <div className="hidden md:flex items-center gap-2 pl-2 border-l border-darkBorder">
            <span className="tabular-nums-mono text-xs text-terminalText">
              {formatPrice(currentQuote.price, currentAsset.symbol)}
            </span>
            <span
              className={`tabular-nums-mono text-[11px] ${
                positive ? 'text-terminalBuy' : 'text-terminalSell'
              }`}
            >
              {positive ? '▲' : '▼'} {formatPercent(currentQuote.changePercent)}
            </span>
          </div>
        )}

        <ChevronDown
          className={`w-3.5 h-3.5 text-terminalMuted transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 top-full mt-1.5 z-50 w-[340px] sm:w-[390px] max-w-[calc(100vw-1.5rem)] rounded-control border border-darkBorder bg-charcoalGreen text-terminalText shadow-terminal overflow-hidden"
        >
          {/* Search input */}
          <div className="p-2.5 border-b border-darkBorder">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-terminalMuted absolute left-2.5 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search symbol or instrument..."
                className="w-full h-8 pl-8 pr-8 rounded-terminal bg-graphite border border-darkBorder text-xs text-terminalText placeholder:text-terminalMuted/70 focus:outline-none focus:border-sage/60"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2 text-terminalMuted hover:text-terminalText"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Category filter tabs */}
            <div className="mt-2 flex items-center gap-1 overflow-x-auto no-scrollbar">
              {(['All', ...ASSET_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 rounded-[3px] text-[11px] whitespace-nowrap transition-colors ${
                    category === cat
                      ? 'bg-graphite text-terminalText font-medium border border-darkBorder'
                      : 'text-terminalMuted hover:text-terminalText'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Asset list */}
          <div className="max-h-[300px] overflow-y-auto terminal-scroll divide-y divide-darkBorder/60">
            {filteredAssets.length === 0 ? (
              <div className="py-8 text-center text-xs text-terminalMuted">
                No instruments match "{search}".
              </div>
            ) : (
              filteredAssets.map((asset) => {
                const q = quotes[asset.symbol];
                const isSelected = asset.symbol === selectedSymbol;
                const isPos = (q?.changePercent ?? 0) >= 0;

                return (
                  <button
                    key={asset.symbol}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onSelect(asset.symbol);
                      setOpen(false);
                      setSearch('');
                    }}
                    className={`w-full px-3 py-2.5 flex items-center justify-between gap-3 text-left transition-colors ${
                      isSelected
                        ? 'bg-graphite text-terminalText'
                        : 'hover:bg-terminalHover/70'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-terminalText">
                          {asset.symbol}
                        </span>
                        <span className="text-[10px] uppercase tracking-wider text-terminalMuted px-1.5 py-0.5 rounded bg-graphite/70 border border-darkBorder/80">
                          {asset.category}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-terminalMuted truncate">
                        {asset.name}
                      </p>
                    </div>

                    {q && (
                      <div className="text-right shrink-0">
                        <p className="tabular-nums-mono text-xs text-terminalText">
                          {formatPrice(q.price, asset.symbol)}
                        </p>
                        <p
                          className={`tabular-nums-mono text-[11px] ${
                            isPos ? 'text-terminalBuy' : 'text-terminalSell'
                          }`}
                        >
                          {isPos ? '▲' : '▼'} {formatPercent(q.changePercent)}
                        </p>
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
