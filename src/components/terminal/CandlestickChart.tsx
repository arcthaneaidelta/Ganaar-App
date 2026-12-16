import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ColorType,
  CrosshairMode,
  LineStyle,
  createChart,
  type IChartApi,
  type IPriceLine,
  type ISeriesApi,
  type SeriesMarker,
  type Time,
  type UTCTimestamp,
} from 'lightweight-charts';
import {
  TIMEFRAME_SECONDS,
  formatCurrency,
  formatPrice,
  getAsset,
} from '../../engine/assets';
import {
  calculateBollingerBands,
  calculateEMA,
  calculateSMA,
} from '../../engine/indicators';
import { marketEngine } from '../../engine/marketSimulation';
import { useSharedClock } from '../../hooks/useClock';
import { useAurelStore } from '../../store/useAurelStore';
import type {
  ActiveTrade,
  Candle,
  ChartIndicators,
  ChartType,
  Timeframe,
} from '../../types/trading';

export interface ChartZoomControls {
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
}

interface CandlestickChartProps {
  symbol: string;
  timeframe: Timeframe;
  chartType?: ChartType;
  showGrid?: boolean;
  showVolume?: boolean;
  showCrosshair?: boolean;
  indicators?: ChartIndicators;
  activeTrades?: ActiveTrade[];
  compact?: boolean;
  height?: number;
  onControlsReady?: (controls: ChartZoomControls) => void;
}

interface OhlcReadout {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  isHovering: boolean;
}

export const CandlestickChart: React.FC<CandlestickChartProps> = ({
  symbol,
  timeframe,
  chartType = 'candlestick',
  showGrid = true,
  showVolume = true,
  showCrosshair = true,
  indicators = { sma: false, ema: false, bollinger: false },
  activeTrades = [],
  compact = false,
  height,
  onControlsReady,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const mainSeriesRef = useRef<ISeriesApi<'Candlestick' | 'Line' | 'Area'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const smaSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const emaSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const bbUpperRef = useRef<ISeriesApi<'Line'> | null>(null);
  const bbMiddleRef = useRef<ISeriesApi<'Line'> | null>(null);
  const bbLowerRef = useRef<ISeriesApi<'Line'> | null>(null);
  const priceLinesRef = useRef<IPriceLine[]>([]);
  const candlesRef = useRef<Candle[]>([]);

  const marketResetCounter = useAurelStore((s) => s.marketResetCounter);
  const nowMs = useSharedClock(!compact);

  const [readout, setReadout] = useState<OhlcReadout | null>(null);
  const [hasData, setHasData] = useState(true);

  const asset = useMemo(() => getAsset(symbol), [symbol]);
  const symbolTrades = useMemo(
    () => activeTrades.filter((t) => t.symbol === symbol),
    [activeTrades, symbol]
  );

  // Compute remaining time in current candle bar
  const barCountdown = useMemo(() => {
    const interval = TIMEFRAME_SECONDS[timeframe];
    const nowSec = Math.floor(nowMs / 1000);
    const rem = interval - (nowSec % interval);
    if (interval >= 3600) {
      const h = Math.floor(rem / 3600);
      const m = Math.floor((rem % 3600) / 60);
      const s = rem % 60;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    const m = Math.floor(rem / 60);
    const s = rem % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }, [nowMs, timeframe]);

  // Helper to refresh indicator overlays from candlesRef
  const syncIndicators = () => {
    const candles = candlesRef.current;
    if (smaSeriesRef.current) {
      smaSeriesRef.current.setData(
        indicators.sma
          ? calculateSMA(candles, 20).map((p) => ({
              time: p.time as UTCTimestamp,
              value: p.value,
            }))
          : []
      );
    }
    if (emaSeriesRef.current) {
      emaSeriesRef.current.setData(
        indicators.ema
          ? calculateEMA(candles, 14).map((p) => ({
              time: p.time as UTCTimestamp,
              value: p.value,
            }))
          : []
      );
    }
    if (bbUpperRef.current && bbMiddleRef.current && bbLowerRef.current) {
      if (indicators.bollinger) {
        const bb = calculateBollingerBands(candles, 20, 2);
        bbUpperRef.current.setData(
          bb.upper.map((p) => ({ time: p.time as UTCTimestamp, value: p.value }))
        );
        bbMiddleRef.current.setData(
          bb.middle.map((p) => ({ time: p.time as UTCTimestamp, value: p.value }))
        );
        bbLowerRef.current.setData(
          bb.lower.map((p) => ({ time: p.time as UTCTimestamp, value: p.value }))
        );
      } else {
        bbUpperRef.current.setData([]);
        bbMiddleRef.current.setData([]);
        bbLowerRef.current.setData([]);
      }
    }
  };

  // Initialize chart instance once
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const chart = createChart(el, {
      width: el.clientWidth || 640,
      height: height ?? (el.clientHeight || 420),
      layout: {
        background: { type: ColorType.Solid, color: '#202824' },
        textColor: '#A2AAA2',
        fontFamily: '"IBM Plex Mono", ui-monospace, monospace',
        fontSize: 11,
      },
      watermark: {
        visible: true,
        fontSize: compact ? 28 : 44,
        horzAlign: 'center',
        vertAlign: 'center',
        color: 'rgba(166, 182, 162, 0.06)',
        text: 'AUREL',
        fontFamily: 'Inter, system-ui, sans-serif',
      },
      grid: {
        vertLines: {
          color: showGrid ? 'rgba(57, 67, 61, 0.65)' : 'transparent',
          style: LineStyle.Solid,
        },
        horzLines: {
          color: showGrid ? 'rgba(57, 67, 61, 0.65)' : 'transparent',
          style: LineStyle.Solid,
        },
      },
      crosshair: {
        mode: showCrosshair ? CrosshairMode.Normal : CrosshairMode.Hidden,
        vertLine: {
          color: 'rgba(166, 182, 162, 0.45)',
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: '#29332E',
        },
        horzLine: {
          color: 'rgba(166, 182, 162, 0.45)',
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: '#29332E',
        },
      },
      rightPriceScale: {
        borderColor: '#39433D',
        scaleMargins: {
          top: 0.1,
          bottom: showVolume ? 0.22 : 0.08,
        },
      },
      timeScale: {
        borderColor: '#39433D',
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 6,
        barSpacing: compact ? 6 : 8,
        minBarSpacing: 3,
      },
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: false,
      },
      handleScale: {
        axisPressedMouseMove: true,
        mouseWheel: true,
        pinch: true,
      },
    });

    chartRef.current = chart;

    // Volume series
    const volumeSeries = chart.addHistogramSeries({
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
      visible: showVolume,
    });
    chart.priceScale('volume').applyOptions({
      scaleMargins: {
        top: 0.82,
        bottom: 0,
      },
    });
    volumeSeriesRef.current = volumeSeries;

    // Indicator series
    smaSeriesRef.current = chart.addLineSeries({
      color: '#A6B6A2',
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: false,
    });
    emaSeriesRef.current = chart.addLineSeries({
      color: '#D4C39A',
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: false,
    });
    bbUpperRef.current = chart.addLineSeries({
      color: 'rgba(166, 182, 162, 0.45)',
      lineWidth: 1,
      lineStyle: LineStyle.Dotted,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: false,
    });
    bbMiddleRef.current = chart.addLineSeries({
      color: 'rgba(166, 182, 162, 0.28)',
      lineWidth: 1,
      lineStyle: LineStyle.Dashed,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: false,
    });
    bbLowerRef.current = chart.addLineSeries({
      color: 'rgba(166, 182, 162, 0.45)',
      lineWidth: 1,
      lineStyle: LineStyle.Dotted,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: false,
    });

    // Crosshair OHLCV listener
    chart.subscribeCrosshairMove((param) => {
      if (!param.time || !param.point) {
        const latest = candlesRef.current[candlesRef.current.length - 1];
        if (latest) {
          setReadout({
            open: latest.open,
            high: latest.high,
            low: latest.low,
            close: latest.close,
            volume: latest.volume,
            isHovering: false,
          });
        }
        return;
      }

      const timeNum = Number(param.time);
      const matched = candlesRef.current.find((c) => c.time === timeNum);
      if (matched) {
        setReadout({
          open: matched.open,
          high: matched.high,
          low: matched.low,
          close: matched.close,
          volume: matched.volume,
          isHovering: true,
        });
      }
    });

    // Expose zoom/reset controls
    if (onControlsReady) {
      onControlsReady({
        zoomIn: () => {
          const ts = chart.timeScale();
          const range = ts.getVisibleLogicalRange();
          if (!range) return;
          const span = range.to - range.from;
          const nextSpan = Math.max(12, span * 0.75);
          const center = (range.from + range.to) / 2;
          ts.setVisibleLogicalRange({
            from: center - nextSpan / 2,
            to: center + nextSpan / 2,
          });
        },
        zoomOut: () => {
          const ts = chart.timeScale();
          const range = ts.getVisibleLogicalRange();
          if (!range) return;
          const span = range.to - range.from;
          const nextSpan = Math.min(260, span * 1.3);
          const center = (range.from + range.to) / 2;
          ts.setVisibleLogicalRange({
            from: center - nextSpan / 2,
            to: center + nextSpan / 2,
          });
        },
        reset: () => {
          chart.timeScale().fitContent();
          chart.priceScale('right').applyOptions({ autoScale: true });
        },
      });
    }

    // Responsive resizing
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.floor(entry.contentRect.width);
        const h = height ?? Math.floor(entry.contentRect.height);
        if (w > 0 && h > 0) {
          chart.applyOptions({ width: w, height: h });
        }
      }
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
      mainSeriesRef.current = null;
      volumeSeriesRef.current = null;
      smaSeriesRef.current = null;
      emaSeriesRef.current = null;
      bbUpperRef.current = null;
      bbMiddleRef.current = null;
      bbLowerRef.current = null;
      priceLinesRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compact, height]);

  // Update visual options (grid, crosshair, volume visibility)
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    chart.applyOptions({
      grid: {
        vertLines: { color: showGrid ? 'rgba(57, 67, 61, 0.65)' : 'transparent' },
        horzLines: { color: showGrid ? 'rgba(57, 67, 61, 0.65)' : 'transparent' },
      },
      crosshair: {
        mode: showCrosshair ? CrosshairMode.Normal : CrosshairMode.Hidden,
      },
      rightPriceScale: {
        scaleMargins: {
          top: 0.1,
          bottom: showVolume ? 0.22 : 0.08,
        },
      },
    });
    if (volumeSeriesRef.current) {
      volumeSeriesRef.current.applyOptions({ visible: showVolume });
    }
  }, [showGrid, showCrosshair, showVolume]);

  // Rebuild main series when symbol, timeframe, chartType, or marketResetCounter changes
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    // Remove previous main series
    if (mainSeriesRef.current) {
      chart.removeSeries(mainSeriesRef.current);
      mainSeriesRef.current = null;
      priceLinesRef.current = [];
    }

    const minMove = Number(Math.pow(10, -asset.decimals).toFixed(asset.decimals));
    const priceFormat = {
      type: 'price' as const,
      precision: asset.decimals,
      minMove,
    };

    let series: ISeriesApi<'Candlestick' | 'Line' | 'Area'>;
    if (chartType === 'line') {
      series = chart.addLineSeries({
        color: '#82A58A',
        lineWidth: 2,
        priceFormat,
        lastValueVisible: true,
        priceLineVisible: true,
        priceLineColor: '#A6B6A2',
      });
    } else if (chartType === 'area') {
      series = chart.addAreaSeries({
        lineColor: '#82A58A',
        topColor: 'rgba(130, 165, 138, 0.28)',
        bottomColor: 'rgba(130, 165, 138, 0.02)',
        lineWidth: 2,
        priceFormat,
        lastValueVisible: true,
        priceLineVisible: true,
        priceLineColor: '#A6B6A2',
      });
    } else {
      series = chart.addCandlestickSeries({
        upColor: '#82A58A',
        downColor: '#C0837C',
        borderUpColor: '#82A58A',
        borderDownColor: '#C0837C',
        wickUpColor: '#82A58A',
        wickDownColor: '#C0837C',
        priceFormat,
        lastValueVisible: true,
        priceLineVisible: true,
        priceLineColor: '#A6B6A2',
      });
    }
    mainSeriesRef.current = series;

    // Load historical candles
    const candles = marketEngine.getCandles(symbol, timeframe);
    candlesRef.current = candles;
    setHasData(candles.length > 0);

    if (candles.length > 0) {
      if (chartType === 'candlestick') {
        (series as ISeriesApi<'Candlestick'>).setData(
          candles.map((c) => ({
            time: c.time as UTCTimestamp,
            open: c.open,
            high: c.high,
            low: c.low,
            close: c.close,
          }))
        );
      } else {
        (series as ISeriesApi<'Line' | 'Area'>).setData(
          candles.map((c) => ({
            time: c.time as UTCTimestamp,
            value: c.close,
          }))
        );
      }

      if (volumeSeriesRef.current) {
        volumeSeriesRef.current.setData(
          candles.map((c) => ({
            time: c.time as UTCTimestamp,
            value: c.volume,
            color:
              c.close >= c.open
                ? 'rgba(130, 165, 138, 0.28)'
                : 'rgba(192, 131, 124, 0.28)',
          }))
        );
      }

      const last = candles[candles.length - 1];
      setReadout({
        open: last.open,
        high: last.high,
        low: last.low,
        close: last.close,
        volume: last.volume,
        isHovering: false,
      });

      syncIndicators();
      chart.timeScale().fitContent();
    }

    // Subscribe to live candle updates
    const unsubscribe = marketEngine.subscribeCandle(symbol, timeframe, (candle, isNew) => {
      if (!mainSeriesRef.current) return;

      if (isNew) {
        candlesRef.current.push(candle);
        if (candlesRef.current.length > 260) candlesRef.current.shift();
      } else if (candlesRef.current.length > 0) {
        candlesRef.current[candlesRef.current.length - 1] = candle;
      }

      if (chartType === 'candlestick') {
        (mainSeriesRef.current as ISeriesApi<'Candlestick'>).update({
          time: candle.time as UTCTimestamp,
          open: candle.open,
          high: candle.high,
          low: candle.low,
          close: candle.close,
        });
      } else {
        (mainSeriesRef.current as ISeriesApi<'Line' | 'Area'>).update({
          time: candle.time as UTCTimestamp,
          value: candle.close,
        });
      }

      if (volumeSeriesRef.current) {
        volumeSeriesRef.current.update({
          time: candle.time as UTCTimestamp,
          value: candle.volume,
          color:
            candle.close >= candle.open
              ? 'rgba(130, 165, 138, 0.28)'
              : 'rgba(192, 131, 124, 0.28)',
        });
      }

      if (isNew || indicators.sma || indicators.ema || indicators.bollinger) {
        syncIndicators();
      }

      setReadout((prev) =>
        prev?.isHovering
          ? prev
          : {
              open: candle.open,
              high: candle.high,
              low: candle.low,
              close: candle.close,
              volume: candle.volume,
              isHovering: false,
            }
      );
    });

    return () => {
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol, timeframe, chartType, asset.decimals, marketResetCounter]);

  // Sync indicators when toggled
  useEffect(() => {
    syncIndicators();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indicators.sma, indicators.ema, indicators.bollinger]);

  // Draw active trade horizontal entry lines & markers
  useEffect(() => {
    const series = mainSeriesRef.current;
    if (!series) return;

    // Clear existing lines
    for (const line of priceLinesRef.current) {
      try {
        series.removePriceLine(line);
      } catch {
        // Ignore if series was recreated
      }
    }
    priceLinesRef.current = [];

    const candles = candlesRef.current;
    const interval = TIMEFRAME_SECONDS[timeframe];
    const markers: SeriesMarker<Time>[] = [];

    for (const trade of symbolTrades) {
      const isBuy = trade.direction === 'BUY';
      const color = isBuy ? '#82A58A' : '#C0837C';

      const line = series.createPriceLine({
        price: trade.entryPrice,
        color,
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: `${trade.direction} · ${formatCurrency(trade.amount)}`,
      });
      priceLinesRef.current.push(line);

      if (candles.length > 0) {
        const entryBucket = Math.floor(trade.entryTime / 1000 / interval) * interval;
        const matchedCandle =
          candles.find((c) => c.time === entryBucket) ?? candles[candles.length - 1];
        markers.push({
          time: matchedCandle.time as UTCTimestamp,
          position: isBuy ? 'belowBar' : 'aboveBar',
          color,
          shape: isBuy ? 'arrowUp' : 'arrowDown',
          text: `${trade.direction} ${formatCurrency(trade.amount)}`,
        });
      }
    }

    markers.sort((a, b) => Number(a.time) - Number(b.time));
    series.setMarkers(markers);
  }, [symbolTrades, timeframe, chartType, symbol]);

  return (
    <div className="relative w-full h-full min-h-[260px] bg-graphite select-none">
      {/* OHLCV Strip */}
      {readout && (
        <div className="pointer-events-none absolute top-2.5 left-3 z-10 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] tabular-nums-mono bg-graphite/80 backdrop-blur-[2px] px-2 py-1 rounded-terminal border border-darkBorder/60">
          <span className="font-sans font-medium text-terminalText text-[11px] tracking-wide">
            {symbol}
          </span>
          <span className="text-terminalMuted">
            O <span className="text-terminalText">{formatPrice(readout.open, symbol)}</span>
          </span>
          <span className="text-terminalMuted">
            H <span className="text-terminalText">{formatPrice(readout.high, symbol)}</span>
          </span>
          <span className="text-terminalMuted">
            L <span className="text-terminalText">{formatPrice(readout.low, symbol)}</span>
          </span>
          <span className="text-terminalMuted">
            C{' '}
            <span
              className={
                readout.close >= readout.open ? 'text-terminalBuy' : 'text-terminalSell'
              }
            >
              {formatPrice(readout.close, symbol)}
            </span>
          </span>
          {!compact && (
            <span className="hidden sm:inline text-terminalMuted">
              Vol <span className="text-terminalText">{readout.volume.toLocaleString()}</span>
            </span>
          )}
        </div>
      )}

      {/* Bar close countdown + active indicators badge */}
      {!compact && (
        <div className="pointer-events-none absolute top-2.5 right-16 z-10 hidden sm:flex items-center gap-2 text-[10px] tabular-nums-mono">
          {indicators.sma && (
            <span className="px-1.5 py-0.5 rounded bg-graphite/80 border border-darkBorder text-sage">
              SMA 20
            </span>
          )}
          {indicators.ema && (
            <span className="px-1.5 py-0.5 rounded bg-graphite/80 border border-darkBorder text-[#D4C39A]">
              EMA 14
            </span>
          )}
          {indicators.bollinger && (
            <span className="px-1.5 py-0.5 rounded bg-graphite/80 border border-darkBorder text-terminalMuted">
              BB 20,2
            </span>
          )}
          <span className="px-2 py-0.5 rounded bg-charcoalGreen/90 border border-darkBorder text-terminalMuted">
            Bar {barCountdown}
          </span>
        </div>
      )}

      {/* Chart canvas container */}
      <div
        ref={containerRef}
        className="w-full h-full"
        style={height ? { height: `${height}px` } : undefined}
      />

      {/* Fallback when no market data is available */}
      {!hasData && (
        <div className="absolute inset-0 flex items-center justify-center bg-graphite text-terminalMuted text-xs">
          No simulated market data available for {symbol}.
        </div>
      )}
    </div>
  );
};
