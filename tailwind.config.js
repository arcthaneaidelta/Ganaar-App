/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#253D32',
          deep: '#1D3028',
          light: '#335244',
        },
        ivory: '#F4F0E6',
        cream: '#FAF8F2',
        sand: {
          DEFAULT: '#C5A77B',
          light: '#D9C3A3',
          dark: '#A6885D',
        },
        sage: {
          DEFAULT: '#78866D',
          light: '#9AA690',
        },
        linen: '#E7DFD0',
        charcoal: '#292D29',
        muted: '#85877F',
        border: '#E5E0D5',
        success: '#64836A',
        warning: '#B68B50',
        error: '#B46F64',
        info: '#71899A',
      },
      fontFamily: {
        sans: ['Manrope', 'system-ui', 'sans-serif'],
        dm: ['"DM Sans"', 'system-ui', 'sans-serif'],
        serif: ['"DM Serif Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(29, 48, 40, 0.06), 0 1px 3px 0 rgba(29, 48, 40, 0.04)',
        elevated: '0 12px 32px -8px rgba(29, 48, 40, 0.12), 0 4px 12px -4px rgba(29, 48, 40, 0.06)',
        panel: '0 20px 48px -16px rgba(29, 48, 40, 0.18)',
      },
      animation: {
        ticker: 'ticker 38s linear infinite',
      },
      keyframes: {
        ticker: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
