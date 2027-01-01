import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e', fullyParallel: true, workers: process.env.CI ? 2 : 3, timeout: 45_000, forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:4199/qurb/', locale: 'fr-FR', timezoneId: 'Europe/Paris', trace: 'retain-on-failure' },
  projects: [
    { name: 'iphone', use: { ...devices['iPhone 15 Pro Max'], deviceScaleFactor: 1 } },
    { name: 'android', use: { ...devices['Pixel 7'], deviceScaleFactor: 1 } },
  ],
  webServer: { command: 'npx vite preview --port 4199 --strictPort', url: 'http://localhost:4199/qurb/', reuseExistingServer: !process.env.CI },
})
