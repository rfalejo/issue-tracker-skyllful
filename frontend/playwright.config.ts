import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end tests run against the full stack started with `docker compose up`.
 * Override the target with E2E_BASE_URL (e.g. http://localhost:5173 for the Vite dev server).
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:8080',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      testMatch: /issues\.desktop\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile',
      testMatch: /issues\.mobile\.spec\.ts/,
      use: { ...devices['Pixel 7'] },
    },
    {
      // Captures the screenshots in docs/screenshots. Run on a freshly seeded database.
      name: 'screenshots',
      testMatch: /screenshots\.spec\.ts/,
      fullyParallel: false,
      use: { ...devices['Desktop Chrome'] },
    },
  ],
})
