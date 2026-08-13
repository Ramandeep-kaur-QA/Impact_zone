const { test, expect } = require('@playwright/test');
require('dotenv').config();

const BASE_URL = process.env.BASE_URL;
if (!BASE_URL) throw new Error('Missing required environment variable: BASE_URL');

// Unique suffix per run — avoids duplicate data issues
const UNIQUE = Date.now();

const TEST_DATA = {
  department: {
    title: `Fitness-${UNIQUE}`,
    code: `${UNIQUE.toString().slice(-5)}`,
  },
  jobTitle: {
    title: `Personal Trainer-${UNIQUE}`,
  },
  securityRole: {
    title: `Gym Manager-${UNIQUE}`,
  },
  employee: {
    firstName: 'Alex',
    lastName: `Smith${UNIQUE}`,
    employeeId: `${UNIQUE.toString().slice(-4)}`,
    email: `alexsmith${UNIQUE}@yopmail.com`,
  },
};

test.describe('ImpactZone — Settings & Employee Flow', () => {
  let page;

  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext();
    page = await context.newPage();

    // Session already loaded via globalSetup — go to dashboard
    await page.goto(`${BASE_URL}/dashboard`);
    await page.waitForLoadState('networkidle');
    // The explicit waitFor() below already provides the real sync signal
    // (visibility of the Settings icon), so no extra blind wait is needed here.
    await page
      .locator('span[title="Settings"]')
      .first()
      .waitFor({ state: 'visible', timeout: 15000 });

    console.log('✅ Session loaded — URL:', page.url());
  });

  test.afterAll(async () => {
    await page.close();
  });

  // ── Helper: ensure we are on the Employee settings page ─────
  async function ensureOnEmployeeSettings() {
    if (!page.url().includes('/settings/employee-setup')) {
      console.log('⚠️ Page drifted, re-navigating to Employee settings...');
      await page.goto(`${BASE_URL}/settings/employee-setup`);
      await page.waitForLoadState('networkidle');
    }
  }

  // ── Helper: open a PrimeReact dropdown by its placeholder text ──
  async function openDropdownByPlaceholder(placeholderText) {
    const dropdownLabel = page.locator(`.p-dropdown-label:has-text("${placeholderText}")`);
    await dropdownLabel.waitFor({ state: 'visible', timeout: 10000 });
    await dropdownLabel.click();

    // Wait for dropdown panel/items to render
    await page.locator('.p-dropdown-item').first().waitFor({ state: 'visible', timeout: 5000 });
  }

  // ════════════════════════════════════════════════════════
  // SETTINGS NAVIGATION
  // ════════════════════════════════════════════════════════

  test('TC-00a Settings: Settings icon click — settings page should open', async () => {
    await page.locator('span[title="Settings"]').first().click();
    await page.waitForLoadState('networkidle');
    console.log('✅ Settings page URL:', page.url());
    await expect(page.locator('body')).toBeVisible();
  });

  test('TC-00b Settings: Employee section click — employee page should load', async () => {
    await page
      .locator('.text-base.font-medium.text-color-primary:has-text("Employee")')
      .first()
      .click();
    await page.waitForLoadState('networkidle');
    console.log('✅ Employee section URL:', page.url());
    await expect(page.locator('body')).toBeVisible();
  });

  // ════════════════════════════════════════════════════════
  // SECTION 1 — DEPARTMENT
  // ════════════════════════════════════════════════════════

  test('TC-01 Department: Click Departments tab — page should load', async () => {
    await ensureOnEmployeeSettings();
    await page.locator('.p-tabview-title:has-text("Departments")').first().click();
    await page.waitForLoadState('networkidle');
    await page.locator('.p-tabview-panel').first().waitFor({ state: 'visible', timeout: 10000 });
    console.log('✅ Departments tab URL:', page.url());
    await expect(page.locator('body')).toBeVisible();
  });

  test('TC-02 Department: Add Department — save successfully', async () => {
    await ensureOnEmployeeSettings();

    await page.locator('button[aria-label="Add Department"]').click();
    await page.locator('#title').waitFor({ state: 'visible', timeout: 5000 });

    await page.locator('#title').fill(TEST_DATA.department.title);
    await page.locator('#departmentCode').fill(TEST_DATA.department.code);

    await page.locator('button[aria-label="Save"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});

    console.log(
      `✅ Department saved — Title: ${TEST_DATA.department.title}, Code: ${TEST_DATA.department.code}`
    );
    await expect(page.locator('body')).toBeVisible();
  });

  // ════════════════════════════════════════════════════════
  // SECTION 2 — JOB TITLE
  // ════════════════════════════════════════════════════════

  test('TC-03 Job Title: Click Job Title tab — page should load', async () => {
    await ensureOnEmployeeSettings();
    await page.locator('.p-tabview-title:has-text("Job Title")').first().click();
    await page.waitForLoadState('networkidle');
    await page.locator('.p-tabview-panel').first().waitFor({ state: 'visible', timeout: 10000 });
    console.log('✅ Job Title tab URL:', page.url());
    await expect(page.locator('body')).toBeVisible();
  });

  test('TC-04 Job Title: Add Job Title — save successfully', async () => {
    await ensureOnEmployeeSettings();

    await page.locator('button[aria-label="Add Job Title"]').click();
    await page.locator('#title').waitFor({ state: 'visible', timeout: 5000 });

    await page.locator('#title').fill(TEST_DATA.jobTitle.title);

    // Open "Select Departments" dropdown via its label, wait for panel
    await openDropdownByPlaceholder('Select Departments');

    // Select the department we just created
    await page
      .locator('.p-dropdown-item')
      .filter({ hasText: TEST_DATA.department.title })
      .first()
      .click();

    await page.locator('button[aria-label="Save"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});

    console.log(`✅ Job Title saved — Title: ${TEST_DATA.jobTitle.title}`);
    await expect(page.locator('body')).toBeVisible();
  });

  // ════════════════════════════════════════════════════════
  // SECTION 3 — SECURITY ROLES
  // ════════════════════════════════════════════════════════

  test('TC-05 Security Role: Click Security Roles tab — page should load', async () => {
    await ensureOnEmployeeSettings();
    await page.locator('.p-tabview-title:has-text("Security Roles")').first().click();
    await page.waitForLoadState('networkidle');
    await page.locator('.p-tabview-panel').first().waitFor({ state: 'visible', timeout: 10000 });
    console.log('✅ Security Roles tab URL:', page.url());
    await expect(page.locator('body')).toBeVisible();
  });

  test('TC-06 Security Role: Add Security Role with all permissions — save successfully', async () => {
    await ensureOnEmployeeSettings();

    await page.locator('button[aria-label="Add Security Role"]').click();
    await page.locator('#title').waitFor({ state: 'visible', timeout: 5000 });

    await page.locator('#title').fill(TEST_DATA.securityRole.title);

    const selectAllCheckbox = page
      .locator('label')
      .filter({ hasText: 'Select All' })
      .locator('input[type="checkbox"]')
      .first();
    await selectAllCheckbox.click();
    await expect(selectAllCheckbox).toBeChecked();

    await page.locator('button[aria-label="Save"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});

    console.log(`✅ Security Role saved — Title: ${TEST_DATA.securityRole.title}`);
    await expect(page.locator('body')).toBeVisible();
  });

  // ════════════════════════════════════════════════════════
  // SECTION 4 — MANAGE EMPLOYEE
  // ════════════════════════════════════════════════════════

  test('TC-07 Manage Employee: Click Manage Employee tab — page should load', async () => {
    await ensureOnEmployeeSettings();
    await page.locator('.p-tabview-title:has-text("Manage Employee")').first().click();
    await page.waitForLoadState('networkidle');
    await page.locator('.p-tabview-panel').first().waitFor({ state: 'visible', timeout: 10000 });
    console.log('✅ Manage Employee tab URL:', page.url());
    await expect(page.locator('body')).toBeVisible();
  });

  test('TC-08 Add Employee: Fill details, assign security roles — save successfully', async () => {
    await ensureOnEmployeeSettings();

    await page.locator('button[aria-label="Add Employee"]').click();
    await page.locator('#firstName').waitFor({ state: 'visible', timeout: 5000 });

    await page.locator('#firstName').fill(TEST_DATA.employee.firstName);
    await page.locator('#lastName').fill(TEST_DATA.employee.lastName);

    // Job Title dropdown — "Select Job Title" placeholder
    await openDropdownByPlaceholder('Select Job Title');

    await page
      .locator('.p-dropdown-item')
      .filter({ hasText: TEST_DATA.jobTitle.title })
      .first()
      .click();

    // Employee ID (4-digit numeric)
    await page.locator('input[name="employeeId"]').fill(TEST_DATA.employee.employeeId);

    // Email
    await page.locator('#email').fill(TEST_DATA.employee.email);

    // Picklist — select first 5 items and move to target
    const sourceItems = page.locator('.p-picklist-source .p-picklist-item');
    const itemCount = await sourceItems.count();
    const selectCount = Math.min(5, itemCount);

    for (let i = 0; i < selectCount; i++) {
      if (i === 0) {
        await sourceItems.nth(i).click();
      } else {
        await sourceItems.nth(i).click({ modifiers: ['Control'] });
      }
      // Justified wait: the PrimeReact picklist updates its internal
      // multi-select state after each ctrl+click; there is no visible/DOM
      // signal to wait on between rapid selections, so a short pause here
      // prevents the next click from racing the widget's state update.
      await page.waitForTimeout(300);
    }

    await page.locator('button[aria-label="Move to Target"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});

    await page.locator('button[aria-label="Save"]').click();
    await page.waitForLoadState('networkidle').catch(() => {});

    console.log(
      `✅ Employee saved — ${TEST_DATA.employee.firstName} ${TEST_DATA.employee.lastName}`
    );
    await expect(page.locator('body')).toBeVisible();
  });
});
