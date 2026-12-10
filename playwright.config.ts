import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests for the main flows (docs/how-to/run-e2e.md). They drive a store that is
 * already running, the local one by default, so its API and Supabase must be up too.
 */
export default defineConfig({
  testDir: './e2e',
  // The flows share the demo accounts, their carts and the demo stock.
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
    locale: 'en-US',
    timezoneId: 'Asia/Jakarta',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
