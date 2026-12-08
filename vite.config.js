import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Для GitHub Pages збірка живе за адресою /carpathian-routes/,
// а під час розроблення сайт відкривається з кореня.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/carpathian-routes/' : '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    clearMocks: true,
  },
}))
