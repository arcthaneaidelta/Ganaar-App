import React from 'react';
import { TIMEFRAMES } from '../../engine/assets';
import type { Timeframe } from '../../types/trading';

interface TimeframeSelectorProps {
  value: Timeframe;
  onChange: (tf: Timeframe) => void;
}

export const TimeframeSelector: React.FC<TimeframeSelectorProps> = ({
  value,
  onChange,
}) => {
  return (
    <div
      role="tablist"
      aria-label="Chart timeframe"
      className="flex items-center gap-0.5 overflow-x-auto no-scrollbar"
    >
      {TIMEFRAMES.map((tf) => {
        const active = tf === value;
        return (
          <button
            key={tf}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tf)}
            className={`min-w-[36px] h-7 px-2 rounded-[3px] text-[11px] tabular-nums-mono transition-colors shrink-0 ${
              active
                ? 'bg-graphite text-terminalText font-medium border border-sage/40'
                : 'text-terminalMuted hover:text-terminalText hover:bg-terminalHover/50'
            }`}
          >
            {tf}
          </button>
        );
      })}
    </div>
  );
};
