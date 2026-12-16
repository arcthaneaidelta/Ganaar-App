/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Editorial Light Palette
        porcelain: '#F5F5F0',
        stone: '#EBECE6',
        surface: '#FFFFFF',
        charcoal: '#202722',
        slate: '#747C76',
        borderLight: '#DFE2DA',
        forest: '#526B59',
        sage: '#A6B6A2',
        botanical: '#648C70',
        brick: '#B87670',
        // Dark Terminal Workspace Palette
        graphite: '#202824',
        graphiteDeep: '#1A201D',
        charcoalGreen: '#29332E',
        terminalHover: '#313C36',
        darkBorder: '#39433D',
        terminalText: '#F1F2EC',
        terminalMuted: '#A2AAA2',
        terminalBuy: '#82A58A',
        terminalSell: '#C0837C',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        terminal: '4px',
        control: '6px',
        editorial: '12px',
      },
      boxShadow: {
        subtle: '0 1px 2px rgba(32, 39, 34, 0.04)',
        editorial: '0 12px 40px -16px rgba(32, 39, 34, 0.12)',
        terminal: '0 16px 40px -12px rgba(0, 0, 0, 0.45)',
      },
      transitionTimingFunction: {
        aurel: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
