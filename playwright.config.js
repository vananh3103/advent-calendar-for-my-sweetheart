import { defineConfig, devices } from '@playwright/test';

const BASE = process.env.E2E_BASE_URL || 'http://localhost:4173/advent-calendar-for-my-sweetheart/';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: 4,
  reporter: [['list']],
  use: { baseURL: BASE, trace: 'off' },
  webServer: process.env.E2E_BASE_URL ? undefined : {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: BASE,
    reuseExistingServer: false,
    timeout: 180_000,
  },
  projects: [
    { name: 'webkit-iphone11', use: { ...devices['iPhone 11'] } },
    { name: 'chromium-pixel7', use: { ...devices['Pixel 7'] } },
  ],
});
