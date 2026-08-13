// ============================================================
// global-setup.js — Runs once before all tests
// Logs in and saves session to .auth/session.json
// ============================================================
const { chromium } = require('@playwright/test');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const BASE_URL = process.env.BASE_URL;
if (!BASE_URL) {
  throw new Error('Missing required environment variable: BASE_URL');
}
const SESSION_FILE = path.join(__dirname, '.auth/session.json');

// CI has no display and should never run headed; locally we keep the
// existing headed + slowMo behaviour so the login can be watched/debugged.
const isCI = !!process.env.CI;

module.exports = async function globalSetup() {
  // Create .auth directory if not exists
  const authDir = path.dirname(SESSION_FILE);
  if (!fs.existsSync(authDir)) fs.mkdirSync(authDir, { recursive: true });

  const browser = await chromium.launch({
    headless: isCI,
    slowMo: isCI ? 0 : process.env.SLOW_MO ? parseInt(process.env.SLOW_MO) : 700,
  });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  });
  const page = await context.newPage();

  // Go to login page
  await page.goto(`${BASE_URL}/login`);
  await page.waitForLoadState('networkidle');

  // Fill credentials
  await page.locator('#email').fill(process.env.ADMIN_EMAIL);
  await page.locator('input[name="password"]').fill(process.env.ADMIN_PASSWORD);
  await page.locator('button[aria-label="Log In"]').click();

  // Wait until login is done
  await page.waitForFunction(() => !window.location.href.includes('/login'), {
    timeout: 15000,
  });
  await page.waitForLoadState('networkidle');
  // Wait for a real post-login element (sidebar) instead of a blind timeout,
  // so the session is only captured once the dashboard has actually rendered.
  await page
    .locator('[class*="sidebar"], nav, [class*="sidenav"]')
    .first()
    .waitFor({ state: 'visible', timeout: 10000 })
    .catch(() => {
      // Non-fatal: some tenants may render a different shell; storageState
      // below still captures whatever session cookies/localStorage exist.
    });

  // Save session
  await context.storageState({ path: SESSION_FILE });
  console.log('✅ Global setup complete — session saved');

  await browser.close();
};
