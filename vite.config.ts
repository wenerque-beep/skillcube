import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 800,
    rolldownOptions: {
      output: { codeSplitting: { groups: [
        { name: 'optics', test: /node_modules[\\/]three[\\/]/ },
        { name: 'motion', test: /node_modules[\\/]gsap[\\/]/ }
      ] } }
    }
  }
})
