import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Root base for Netlify/web hosting; use `vite build --mode electron` for relative Electron paths
export default defineConfig(({ mode }) => ({
  base: mode === 'electron' ? './' : '/',
  plugins: [react()],
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-three': ['three', '@react-three/fiber'],
          'vendor-charts': ['lightweight-charts'],
          'vendor-motion': ['framer-motion'],
        },
      },
    },
  },
}));
