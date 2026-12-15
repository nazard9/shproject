import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Single-file build (npm run build:html): embed every image/icon so the one .html works on its own.
  build: process.env.VITE_HASH_ROUTER ? { assetsInlineLimit: 100_000_000 } : {},
})
