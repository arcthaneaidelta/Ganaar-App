import React from 'react';

interface AurelLogoProps {
  variant?: 'light' | 'dark';
  showDescriptor?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const AurelLogo: React.FC<AurelLogoProps> = ({
  variant = 'dark',
  showDescriptor = false,
  size = 'md',
  className = '',
}) => {
  const isLightText = variant === 'light';
  const markSize = size === 'sm' ? 22 : size === 'lg' ? 32 : 26;

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={markSize}
        height={markSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="4"
          stroke={isLightText ? '#39433D' : '#DFE2DA'}
          strokeWidth="1.2"
          fill={isLightText ? '#29332E' : '#202824'}
        />
        <path
          d="M16 7.2L23.8 23.2H20.6L16 13.4L11.4 23.2H8.2L16 7.2Z"
          fill="#F5F5F0"
        />
        <rect x="13" y="20.4" width="6" height="1.7" fill="#A6B6A2" />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={`tracking-[0.22em] font-medium ${
            size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm'
          } ${isLightText ? 'text-terminalText' : 'text-charcoal'}`}
        >
          AUREL
        </span>
        {showDescriptor && (
          <span
            className={`text-[9px] tracking-[0.2em] uppercase mt-1 ${
              isLightText ? 'text-terminalMuted' : 'text-slate'
            }`}
          >
            MARKET TERMINAL
          </span>
        )}
      </div>
    </div>
  );
};
