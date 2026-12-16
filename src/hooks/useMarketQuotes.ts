import { useEffect, useState } from 'react';
import { marketEngine } from '../engine/marketSimulation';
import type { AssetQuote } from '../types/trading';

export function useMarketQuotes(): Record<string, AssetQuote> {
  const [quotes, setQuotes] = useState<Record<string, AssetQuote>>(() =>
    marketEngine.getQuotes()
  );

  useEffect(() => {
    return marketEngine.subscribeQuotes((next) => {
      setQuotes(next);
    });
  }, []);

  return quotes;
}

export function useAssetQuote(symbol: string): AssetQuote {
  const [quote, setQuote] = useState<AssetQuote>(() => marketEngine.getQuote(symbol));

  useEffect(() => {
    setQuote(marketEngine.getQuote(symbol));
    return marketEngine.subscribeQuotes((all) => {
      const next = all[symbol];
      if (next) {
        setQuote((prev) => (prev.price === next.price && prev.timestamp === next.timestamp ? prev : next));
      }
    });
  }, [symbol]);

  return quote;
}
