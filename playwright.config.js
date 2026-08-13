// @ts-check
require('dotenv').config();
// Enforce required environment variables at load time so missing configuration
// fails fast with a clear message in both local and CI runs.
if (!process.env.BASE_URL) {
  throw new Error('Missing required environment variable: BASE_URL');
}
if (!process.env.ADMIN_EMAIL) {
  throw new Error('Missing required environment variable: ADMIN_EMAIL');
}
if (!process.env.ADMIN_PASSWORD) {
  throw new Error('Missing required environment variable: ADMIN_PASSWORD');
}
const { defineConfig, devices } = require('@playwright/test');

// ── Environment detection ──────────────────────────────────────────────
// CI: process.env.CI is set by GitHub Actions / most CI providers.
const isCI = !!process.env.CI;

module.exports = defineConfig({
  globalSetup: require.resolve('./global-setup'),
  testDir: './tests',

  // The suite relies on sequential state (login session, then settings/data
  // created by earlier tests being present for later ones), so it intentionally
  // stays single-worker/non-parallel rather than defaulting to full parallelism.
  fullyParallel: false,
  workers: 1,

  forbidOnly: isCI,
  // Retries help absorb transient network/UI flakiness in CI without masking
  // real failures locally, where a failure should be investigated immediately.
  retries: isCI ? 1 : 0,

  // Web-first assertions (expect(locator).toBeVisible(), etc.) get their own
  // auto-retry budget, separate from the overall test timeout.
  expect: {
    timeout: 10_000,
  },
  timeout: 60_000,

  reporter: [
    ['html', { outputFolder: 'reports/html-report', open: 'never' }],
    ['list'],
    ['json', { outputFile: 'reports/results.json' }],
    ['allure-playwright', { resultsDir: 'reports/allure-results' }],
  ],

  use: {
    baseURL: process.env.BASE_URL,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',
    // Headless in CI (no display available there); headed locally by default
    // so the existing debugging experience (watching the browser) is preserved.
    headless: isCI,
    viewport: { width: 1280, height: 720 },
    launchOptions: {
      slowMo: isCI ? 0 : process.env.SLOW_MO ? parseInt(process.env.SLOW_MO) : 0,
    },
    storageState: '.auth/session.json',
    ignoreHTTPSErrors: true,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  outputDir: 'reports/test-results/',
});
