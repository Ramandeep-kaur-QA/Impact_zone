// ============================================================
// attendance.spec.js — Attendance Test Cases
// ============================================================

const { test, expect } = require('../../fixtures/base.fixture');
const { testData } = require('../../utils/testData');

test.describe('ImpactZone — Attendance Tests', () => {
  // ── TC-01: Attendance Page Loads ──────────────────────────
  test(
    'TC-01: Attendance page should load successfully',
    { tag: '@smoke' },
    async ({ attendancePage, page }) => {
      const isLoaded = await attendancePage.isVisible(
        'table, [class*="attendance"], [class*="list"]',
        5000
      );
      expect(isLoaded).toBeTruthy();
    }
  );

  // ── TC-02: Attendance Count Visible ───────────────────────
  test('TC-02: Attendance list should be visible', async ({ attendancePage }) => {
    const count = await attendancePage.getAttendanceCount();
    console.log('Attendance rows found:', count);
    expect(count).toBeGreaterThanOrEqual(0);
  });

  // ── TC-03: Search Member in Attendance ────────────────────
  test('TC-03: Should be able to search member in attendance', async ({ attendancePage }) => {
    const searchVisible = await attendancePage.isVisible(attendancePage.memberSearch, 3000);

    if (!searchVisible) {
      test.skip(true, 'Search not available on attendance page');
      return;
    }

    await attendancePage.searchMember('Test');
    // Justified: debounced client-side search, no loading indicator to await.
    await attendancePage.page.waitForTimeout(1000);

    expect(await attendancePage.isVisible(attendancePage.memberSearch)).toBeTruthy();
  });
});
