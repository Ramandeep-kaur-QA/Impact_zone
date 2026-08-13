const { test, expect, chromium } = require('@playwright/test');
const path = require('path');
require('dotenv').config();

const BASE_URL = process.env.BASE_URL;
if (!BASE_URL) throw new Error('Missing required environment variable: BASE_URL');
const isCI = !!process.env.CI;
const SESSION_FILE = path.join(__dirname, '../../.auth/session.json');

test.describe('ImpactZone — Logout', () => {
  let browser;
  let context;
  let page;

  // Load saved session from settings.spec.js — no fresh login needed
  test.beforeAll(async () => {
    browser = await chromium.launch({
      headless: isCI,
      slowMo: isCI ? 0 : process.env.SLOW_MO ? parseInt(process.env.SLOW_MO) : 700,
    });
    context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      storageState: SESSION_FILE,
    });
    page = await context.newPage();

    // Go directly to dashboard — session already has login state
    await page.goto(`${BASE_URL}/dashboard`);
    await page.waitForLoadState('networkidle');
    await page
      .locator('span.text-color-primary.font-semibold:has-text("Ramandeep kaur")')
      .first()
      .waitFor({ state: 'visible', timeout: 10000 });
    console.log('✅ Session loaded — URL:', page.url());
  });

  test.afterAll(async () => {
    await browser.close();
  });

  // ════════════════════════════════════════════════════════
  // LOGOUT — SINGLE TEST
  // ════════════════════════════════════════════════════════

  test(
    'TC-01 Logout: Profile → Logout → Yes — should navigate to login page',
    { tag: '@smoke' },
    async () => {
      // Step 1: Click profile name to open dropdown
      await page
        .locator('span.text-color-primary.font-semibold:has-text("Ramandeep kaur")')
        .click();
      await page
        .locator('.p-menuitem-text:has-text("Logout")')
        .waitFor({ state: 'visible', timeout: 5000 });

      // Step 2: Click Logout from dropdown
      await page.locator('.p-menuitem-text:has-text("Logout")').click();
      await page
        .locator('button[aria-label="Yes"][name="accept"]')
        .waitFor({ state: 'visible', timeout: 5000 });

      // Step 3: Click Yes on confirmation popup
      await page.locator('button[aria-label="Yes"][name="accept"]').click();
      await page.waitForURL((url) => url.href.includes('/login'), { timeout: 10000 });

      expect(page.url()).toContain('/login');
      console.log('✅ Logout successful — all scripts complete');
    }
  );
});
