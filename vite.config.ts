import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteStaticCopy } from 'vite-plugin-static-copy'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    viteStaticCopy({
      targets: ['cmaps', 'standard_fonts', 'wasm', 'iccs'].map((directory) => ({
        src: `node_modules/pdfjs-dist/${directory}`,
        dest: 'pdf-assets',
      })),
    }),
  ],
  server: {
    proxy: {
      '/api': {
        target: 'https://sirs-api-gateway-production.up.railway.app',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
