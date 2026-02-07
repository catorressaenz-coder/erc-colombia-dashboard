import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/erc-colombia-dashboard/',
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 20000,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-charts': ['recharts'],
          'vendor-leaflet': ['leaflet', 'react-leaflet'],
          'vendor-table': ['@tanstack/react-table'],
          'data-geo': ['./src/data/colombia-geo.json']
        }
      }
    }
  }
})
