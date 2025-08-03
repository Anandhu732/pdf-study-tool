// Alternative Vite configuration without HMR for Electron
// Use this if WebSocket issues persist

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['pdfjs-dist/build/pdf.worker.entry'],
    include: ['pdfjs-dist']
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'pdfjs': ['pdfjs-dist']
        }
      }
    }
  },
  server: {
    port: 5173,
    host: 'localhost',
    strictPort: true,
    headers: {
      'Cross-Origin-Embedder-Policy': 'credentialless',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cache-Control': 'public, max-age=3600'
    },
    // Disable HMR for Electron compatibility
    hmr: false,
    watch: {
      // Use polling instead of file system events
      usePolling: true,
      interval: 1000
    }
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify(mode === 'production' ? 'production' : 'development')
  }
}));
