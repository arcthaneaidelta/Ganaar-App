# AUREL — Local Trading Terminal

Interactive frontend demonstration of **AUREL**, a local trading terminal and candlestick charting workstation built with React, TypeScript, Tailwind CSS, TradingView Lightweight Charts, Three.js / React Three Fiber, Framer Motion, and Zustand.

> **Disclaimer:** All market prices, candlestick feeds, and trade executions in this demonstration are locally simulated. No backend service, live market data feed, or real brokerage execution is connected.

## Features

- **Initialization Sequence:** Deep graphite startup sequence with animated market waveform and staged status readouts.
- **Editorial Landing Page:** Three.js / React Three Fiber 3D architectural candlestick landscape (with automatic WebGL & mobile fallback), live simulated market ticker, interactive charting preview, working 10-second trade simulator, local session balance preview, and desktop/laptop workstation framing.
- **Interactive Trading Terminal:**
  - **TradingView Lightweight Charts:** Japanese candlesticks, line, and area views; volume histogram; live crosshair OHLCV strip; bar close countdown; zoom/reset/fullscreen controls.
  - **13 Simulated Instruments:** Categorized across Forex, Crypto, Indices, and Commodities with searchable dropdown and dedicated Markets Directory.
  - **7 Aggregated Timeframes:** `1m`, `5m`, `15m`, `30m`, `1h`, `4h`, `1D` synchronized to the centralized price simulation engine.
  - **Live Technical Indicators:** Real-time SMA (20), EMA (14), and Bollinger Bands (20, 2σ).
  - **Trade Execution Engine:** Buy/Sell execution with horizontal entry price lines and chart markers, centralized 1-second countdowns, multiple simultaneous positions, automated settlement, toast notifications, and reconciled accounting.
  - **Session History & Statistics:** Filterable/sortable completed trade ledger, trade lifecycle detail modal, win rate, and cumulative session P&L area chart.
  - **Local Persistence & Settings:** Versioned `localStorage` persistence for balance, positions, history, chart preferences, density, sound effects, and reduced motion.
- **Responsive Design:** Dedicated desktop workstation, laptop layout, tablet slide-over trade drawer, and mobile bottom-navigation terminal.

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check and build for production
npm run build

# Preview production build
npm run preview
```

## Electron Packaging Readiness

The Vite build is configured with relative asset paths (`base: './'`) and zero backend dependencies, allowing the compiled `dist/` bundle to be loaded directly inside an Electron `BrowserWindow` for future native desktop packaging.
