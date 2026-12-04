import { defineConfig, devices } from '@playwright/test';

if (!process.env.NO_PROXY) {
  process.env.NO_PROXY = 'localhost,127.0.0.1';
}
if (!process.env.no_proxy) {
  process.env.no_proxy = 'localhost,127.0.0.1';
}

/**
 * Playwright E2E configuration for SkillBridge
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'html',
  use: {
    baseURL:
      process.env.PW_PREVIEW === '1'
        ? 'http://localhost:4173'
        : 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      grep: /@key-flow/,
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      grep: /@key-flow/,
    },
  ],
  webServer: {
    command:
      process.env.PW_PREVIEW === '1'
        ? 'npx vite preview --port 4173 --strictPort'
        : 'npm run dev',
    url:
      process.env.PW_PREVIEW === '1'
        ? 'http://localhost:4173'
        : 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    env: {
      VITE_USE_MOCKS: 'true',
    },
  },
});
