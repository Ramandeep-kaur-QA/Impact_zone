// ============================================================
// base.fixture.js — Shared test fixtures
// Provides pre-logged-in page to all tests that need it
// ============================================================
const { test: base, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { DashboardPage } = require('../pages/DashboardPage');
const { MembersPage } = require('../pages/MembersPage');
const { ForgotPasswordPage } = require('../pages/ForgotPasswordPage');
const { PlansPage } = require('../pages/PlansPage');
const { AttendancePage } = require('../pages/AttendancePage');
const { EmployeePage } = require('../pages/EmployeePage');
require('dotenv').config();

const test = base.extend({
  // Auto-login fixture — use this in any test that needs auth
  authenticatedPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.login(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
    await page.waitForFunction(() => !window.location.href.includes('/login'), { timeout: 15000 });
    await use(page);
  },

  // Page Object fixtures — ready-to-use in tests
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  dashboardPage: async ({ authenticatedPage }, use) => {
    await use(new DashboardPage(authenticatedPage));
  },

  membersPage: async ({ authenticatedPage }, use) => {
    const dashboard = new DashboardPage(authenticatedPage);
    await dashboard.goToMembers();
    await use(new MembersPage(authenticatedPage));
  },

  plansPage: async ({ authenticatedPage }, use) => {
    const dashboard = new DashboardPage(authenticatedPage);
    await dashboard.goToPlans();
    await use(new PlansPage(authenticatedPage));
  },

  attendancePage: async ({ authenticatedPage }, use) => {
    const dashboard = new DashboardPage(authenticatedPage);
    await dashboard.goToAttendance();
    await use(new AttendancePage(authenticatedPage));
  },

  // Employee fixture — navigates to Settings → Employee section
  employeePage: async ({ authenticatedPage }, use) => {
    const dashboard = new DashboardPage(authenticatedPage);
    await dashboard.goToSettings();
    await authenticatedPage
      .locator('.text-base.font-medium.text-color-primary:has-text("Employee")')
      .first()
      .click();
    await authenticatedPage.waitForLoadState('networkidle');
    // Wait for the Employee settings tabs to actually render instead of a blind timeout
    await authenticatedPage
      .locator('.p-tabview-title:has-text("Departments")')
      .first()
      .waitFor({ state: 'visible', timeout: 10000 });
    await use(new EmployeePage(authenticatedPage));
  },

  // Forgot Password fixture — not authenticated, starts fresh on /forgot-password
  forgotPasswordPage: async ({ page, context }, use) => {
    const forgotPasswordPage = new ForgotPasswordPage(page, context);
    await forgotPasswordPage.goto();
    await use(forgotPasswordPage);
  },
});

module.exports = { test, expect };
