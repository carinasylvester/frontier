import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  timeout: 90000,
  workers: 2,
  use: { baseURL: 'http://127.0.0.1:4268/frontier/', reducedMotion: 'reduce' },
  webServer: {
    reuseExistingServer: !process.env.CI,
    command: 'node scripts/serve.mjs',
    url: 'http://127.0.0.1:4268/frontier/',
  },
})
