import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AreaChart,
  BarChart2,
  Check,
  LineChart,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ChartIndicators, ChartType, Timeframe } from '../../types/trading';
import { TimeframeSelector } from './TimeframeSelector';

interface ChartToolbarProps {
  timeframe: Timeframe;
  onTimeframeChange: (tf: Timeframe) => void;
  chartType: ChartType;
  onChartTypeChange: (type: ChartType) => void;
  indicators: ChartIndicators;
  onToggleIndicator: (key: keyof ChartIndicators) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetChart: () => void;
  chartFullscreen: boolean;
  onToggleChartFullscreen: () => void;
}

export const ChartToolbar: React.FC<ChartToolbarProps> = ({
  timeframe,
  onTimeframeChange,
  chartType,
  onChartTypeChange,
  indicators,
  onToggleIndicator,
  onZoomIn,
  onZoomOut,
  onResetChart,
  chartFullscreen,
  onToggleChartFullscreen,
}) => {
  const [indOpen, setIndOpen] = useState(false);
  const indRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!indOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (indRef.current && !indRef.current.contains(e.target as Node)) {
        setIndOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIndOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [indOpen]);

  const activeIndicatorCount =
    Number(indicators.sma) + Number(indicators.ema) + Number(indicators.bollinger);

  return (
    <div className="min-h-[40px] px-3 py-1.5 border-b border-darkBorder bg-charcoalGreen/80 flex flex-wrap items-center justify-between gap-2">
      {/* Left: Timeframe selector */}
      <TimeframeSelector value={timeframe} onChange={onTimeframeChange} />

      {/* Right: Chart type, indicators, zoom & fullscreen */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {/* Chart type switch */}
        <div className="inline-flex items-center rounded-terminal border border-darkBorder bg-graphite p-0.5">
          {(
            [
              { id: 'candlestick', label: 'Candles', Icon: BarChart2 },
              { id: 'line', label: 'Line', Icon: LineChart },
              { id: 'area', label: 'Area', Icon: AreaChart },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onChartTypeChange(id)}
              title={`${label} view`}
              aria-label={`${label} view`}
              className={`h-6 px-2 rounded-[3px] inline-flex items-center gap-1 text-[11px] transition-colors ${
                chartType === id
                  ? 'bg-charcoalGreen text-terminalText'
                  : 'text-terminalMuted hover:text-terminalText'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* Indicators dropdown */}
        <div ref={indRef} className="relative">
          <button
            type="button"
            onClick={() => setIndOpen((v) => !v)}
            className={`h-7 px-2.5 rounded-terminal border text-[11px] inline-flex items-center gap-1.5 transition-colors ${
              activeIndicatorCount > 0
                ? 'border-sage/50 bg-graphite text-terminalText'
                : 'border-darkBorder bg-graphite text-terminalMuted hover:text-terminalText'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-sage" />
            <span>Indicators</span>
            {activeIndicatorCount > 0 && (
              <span className="tabular-nums-mono text-[10px] px-1 rounded bg-forest/40 text-terminalText">
                {activeIndicatorCount}
              </span>
            )}
          </button>

          {indOpen && (
            <div className="absolute right-0 top-full mt-1.5 z-40 w-56 rounded-control border border-darkBorder bg-charcoalGreen text-terminalText shadow-terminal p-1.5">
              <p className="px-2 py-1 text-[10px] uppercase tracking-[0.16em] text-terminalMuted">
                Overlays (Calculated Live)
              </p>
              {(
                [
                  {
                    key: 'sma',
                    label: 'Moving Average (SMA 20)',
                    swatch: 'bg-sage',
                  },
                  {
                    key: 'ema',
                    label: 'Exponential MA (EMA 14)',
                    swatch: 'bg-[#D4C39A]',
                  },
                  {
                    key: 'bollinger',
                    label: 'Bollinger Bands (20, 2)',
                    swatch: 'bg-terminalMuted',
                  },
                ] as const
              ).map((item) => {
                const enabled = indicators[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onToggleIndicator(item.key)}
                    className="w-full px-2 py-2 rounded-terminal flex items-center justify-between gap-2 text-xs hover:bg-terminalHover transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${item.swatch}`} />
                      <span>{item.label}</span>
                    </span>
                    <span
                      className={`w-4 h-4 rounded-[3px] border flex items-center justify-center ${
                        enabled
                          ? 'border-sage bg-forest text-white'
                          : 'border-darkBorder'
                      }`}
                    >
                      {enabled && <Check className="w-3 h-3" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="h-4 w-[1px] bg-darkBorder mx-0.5 hidden sm:block" />

        {/* Zoom / Reset / Chart Fullscreen */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onZoomIn}
            title="Zoom in"
            aria-label="Zoom in"
            className="w-7 h-7 inline-flex items-center justify-center rounded-terminal border border-darkBorder bg-graphite text-terminalMuted hover:text-terminalText transition-colors"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onZoomOut}
            title="Zoom out"
            aria-label="Zoom out"
            className="w-7 h-7 inline-flex items-center justify-center rounded-terminal border border-darkBorder bg-graphite text-terminalMuted hover:text-terminalText transition-colors"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onResetChart}
            title="Reset chart view"
            aria-label="Reset chart view"
            className="w-7 h-7 inline-flex items-center justify-center rounded-terminal border border-darkBorder bg-graphite text-terminalMuted hover:text-terminalText transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleChartFullscreen}
            title={chartFullscreen ? 'Exit expanded chart' : 'Expand chart'}
            aria-label={chartFullscreen ? 'Exit expanded chart' : 'Expand chart'}
            className="w-7 h-7 inline-flex items-center justify-center rounded-terminal border border-darkBorder bg-graphite text-terminalMuted hover:text-terminalText transition-colors"
          >
            {chartFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
