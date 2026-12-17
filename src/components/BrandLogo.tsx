import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  showDescriptor?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  showDescriptor = false,
  size = 'md',
}) => {
  const isLight = variant === 'light';
  const markSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-9 h-9';
  const titleSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${markSize} rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 ${
          isLight
            ? 'bg-ivory/15 border border-ivory/25 text-ivory'
            : 'bg-forest text-ivory shadow-soft'
        }`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5"
          aria-hidden="true"
        >
          {/* Minimalist stylized poultry silhouette & wheat grain */}
          <path
            d="M8.5 22.5C8.5 16.5 12.2 11.5 18.2 10.5C19.5 10.3 20.6 9.3 21.1 8.1C21.8 9.2 22.5 10.6 22.5 12.2C22.5 17.8 18.2 22.5 12.5 22.5H8.5Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M22.2 11.2L25 12.3L22.3 13.7"
            stroke="#C5A77B"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="19.2" cy="12.5" r="1" fill="currentColor" />
          <path
            d="M11.5 22.5V25.5M15.5 22.5V25.5"
            stroke="#C5A77B"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-editorial tracking-tight ${titleSize} ${
            isLight ? 'text-ivory' : 'text-forest'
          }`}
        >
          Ganaar
        </span>
        {showDescriptor && (
          <span
            className={`text-[10px] uppercase tracking-[0.16em] font-medium mt-0.5 ${
              isLight ? 'text-ivory/70' : 'text-muted'
            }`}
          >
            Filière Avicole · Sénégal
          </span>
        )}
      </div>
    </div>
  );
};
