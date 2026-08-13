const { test, expect, chromium } = require('@playwright/test');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const VALID_EMAIL = process.env.ADMIN_EMAIL;
const VALID_PASSWORD = process.env.ADMIN_PASSWORD;
const BASE_URL = process.env.BASE_URL;
if (!BASE_URL) throw new Error('Missing required environment variable: BASE_URL');
const SESSION_FILE = path.join(__dirname, '../../.auth/session.json');
const isCI = !!process.env.CI;

test.describe('ImpactZone — Full Auth Flow', () => {
  let browser;
  let context;
  let page;

  test.beforeAll(async () => {
    const authDir = path.dirname(SESSION_FILE);
    if (!fs.existsSync(authDir)) fs.mkdirSync(authDir, { recursive: true });

    browser = await chromium.launch({
      headless: isCI,
      slowMo: isCI ? 0 : process.env.SLOW_MO ? parseInt(process.env.SLOW_MO) : 700,
    });
    // No storageState — fresh login tests
    context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
    });
    page = await context.newPage();
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');
  });

  test.afterAll(async () => {
    await context.storageState({ path: SESSION_FILE });
    console.log('✅ Session saved for settings and logout specs');
    await browser.close();
  });

  async function resetToLogin() {
    if (!page.url().includes('/login')) {
      await page.goto(`${BASE_URL}/login`);
      await page.waitForLoadState('networkidle');
    }
    // .clear() already auto-waits on the element; no extra settle needed.
    await page.locator('#email').clear();
    await page.locator('input[name="password"]').clear();
  }

  async function resetToForgot() {
    if (!page.url().includes('/forgot-password')) {
      await page.goto(`${BASE_URL}/forgot-password`);
      await page.waitForLoadState('networkidle');
    }
    // .clear() already auto-waits on the element; no extra settle needed.
    await page.locator('#email').clear();
  }

  // ════════════════════════════════════════════════════════
  // SECTION 1 — NEGATIVE LOGIN TESTS
  // ════════════════════════════════════════════════════════

  test('TC-01 Negative: Wrong password — should stay on login page', async () => {
    await resetToLogin();
    await page.locator('#email').fill(VALID_EMAIL);
    await page.locator('input[name="password"]').fill('WrongPass@999');
    await page.locator('button[aria-label="Log In"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});
    expect(page.url()).toContain('/login');
  });

  test('TC-02 Negative: Wrong email — should stay on login page', async () => {
    await resetToLogin();
    await page.locator('#email').fill('wronguser@fake.com');
    await page.locator('input[name="password"]').fill(VALID_PASSWORD);
    await page.locator('button[aria-label="Log In"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});
    expect(page.url()).toContain('/login');
  });

  test('TC-03 Negative: Both fields empty — should not login', async () => {
    await resetToLogin();
    await page.locator('button[aria-label="Log In"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});
    expect(page.url()).toContain('/login');
  });

  test('TC-04 Negative: Empty email only — should not login', async () => {
    await resetToLogin();
    await page.locator('input[name="password"]').fill(VALID_PASSWORD);
    await page.locator('button[aria-label="Log In"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});
    expect(page.url()).toContain('/login');
  });

  test('TC-05 Negative: Empty password only — should not login', async () => {
    await resetToLogin();
    await page.locator('#email').fill(VALID_EMAIL);
    await page.locator('button[aria-label="Log In"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});
    expect(page.url()).toContain('/login');
  });

  test('TC-06 Negative: Invalid email format — should not login', async () => {
    await resetToLogin();
    await page.locator('#email').fill('invalidemail');
    await page.locator('input[name="password"]').fill(VALID_PASSWORD);
    await page.locator('button[aria-label="Log In"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});
    expect(page.url()).toContain('/login');
  });

  test('TC-07 Negative: SQL injection attempt — should not login', async () => {
    await resetToLogin();
    await page.locator('#email').fill('admin OR 1=1');
    await page.locator('input[name="password"]').fill('admin OR 1=1');
    await page.locator('button[aria-label="Log In"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});
    expect(page.url()).toContain('/login');
  });

  test('TC-08 Negative: Spaces only — should not login', async () => {
    await resetToLogin();
    await page.locator('#email').fill('   ');
    await page.locator('input[name="password"]').fill('   ');
    await page.locator('button[aria-label="Log In"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});
    expect(page.url()).toContain('/login');
  });

  test('TC-09 Negative: Wrong email + wrong password — should not login', async () => {
    await resetToLogin();
    await page.locator('#email').fill('wrong@wrong.com');
    await page.locator('input[name="password"]').fill('WrongPass@123');
    await page.locator('button[aria-label="Log In"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});
    expect(page.url()).toContain('/login');
  });

  // ════════════════════════════════════════════════════════
  // SECTION 2 — FORGOT PASSWORD
  // ════════════════════════════════════════════════════════

  test('TC-10 Forgot: Link click — forgot page should open', async () => {
    await resetToLogin();
    await page.locator('a[href="/forgot-password"]').click();
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/forgot-password');
  });

  test('TC-11 Forgot Negative: Empty email — should not submit', async () => {
    await resetToForgot();
    await page.locator('button[aria-label="Send Reset OTP"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});
    expect(page.url()).toContain('/forgot-password');
  });

  test('TC-12 Forgot Negative: Invalid email format — should not submit', async () => {
    await resetToForgot();
    await page.locator('#email').fill('invalidemail');
    await page.locator('button[aria-label="Send Reset OTP"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});
    expect(page.url()).toContain('/forgot-password');
  });

  test('TC-13 Forgot Negative: Wrong email — should not submit', async () => {
    await resetToForgot();
    await page.locator('#email').fill('notexist@fake.com');
    await page.locator('button[aria-label="Send Reset OTP"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});
    expect(page.url()).toContain('/forgot-password');
  });

  test('TC-14 Forgot Negative: Spaces only — should not submit', async () => {
    await resetToForgot();
    await page.locator('#email').fill('   ');
    await page.locator('button[aria-label="Send Reset OTP"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});
    expect(page.url()).toContain('/forgot-password');
  });

  test('TC-15 Forgot: Back to Login — should return to login page', async () => {
    await resetToForgot();
    await page.locator('a[href="/login"]').click();
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('/login');
  });

  // ════════════════════════════════════════════════════════
  // SECTION 3 — POSITIVE LOGIN
  // ════════════════════════════════════════════════════════

  test('TC-16 Positive: Valid credentials — login should succeed', { tag: '@smoke' }, async () => {
    await resetToLogin();
    await page.locator('#email').fill(VALID_EMAIL);
    await page.locator('input[name="password"]').fill(VALID_PASSWORD);
    await page.locator('button[aria-label="Log In"]').click();
    await page.waitForURL((url) => !url.href.includes('/login'), { timeout: 15000 });
    expect(page.url()).not.toContain('/login');
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');
  });

  test('TC-17 Positive: Remember Me unchecked — login should succeed', async () => {
    await resetToLogin();
    await page.locator('#email').fill(VALID_EMAIL);
    await page.locator('input[name="password"]').fill(VALID_PASSWORD);
    const cb = page.locator('#rememberMe');
    if (await cb.isChecked()) await cb.uncheck();
    await page.locator('button[aria-label="Log In"]').click();
    await page.waitForURL((url) => !url.href.includes('/login'), { timeout: 15000 });
    expect(page.url()).not.toContain('/login');
    // Stay logged in — session saved in afterAll
  });
});
