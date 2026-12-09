import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Для GitHub Pages збірка живе за адресою /<назва-репозиторію>/ (її бере з
// GITHUB_REPOSITORY у workflow), а під час розроблення сайт відкривається з кореня.
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1]
export default defineConfig(({ command }) => ({
  base: command === 'build' ? `/${repo || 'carpathian-routes'}/` : '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    clearMocks: true,
  },
}))
