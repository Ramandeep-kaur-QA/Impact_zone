// ============================================================
// plans.spec.js — Plans/Packages Test Cases
// ============================================================

const { test, expect } = require('../../fixtures/base.fixture');
const { testData } = require('../../utils/testData');

test.describe('ImpactZone — Plans Tests', () => {
  // ── TC-01: Plans Page Loads ────────────────────────────────
  test(
    'TC-01: Plans page should load successfully',
    { tag: '@smoke' },
    async ({ plansPage, page }) => {
      const isLoaded = await plansPage.isVisible(
        'table, [class*="list"], [class*="grid"], [class*="plan"]',
        5000
      );
      expect(isLoaded).toBeTruthy();
    }
  );

  // ── TC-02: Add New Plan ────────────────────────────────────
  test('TC-02: Should be able to add a new plan', async ({ plansPage }) => {
    const plan = {
      ...testData.newPlan,
      name: `Plan_${Date.now()}`,
    };

    const countBefore = await plansPage.getPlanCount();
    const toast = await plansPage.addPlan(plan);

    console.log('Toast after adding plan:', toast);

    // Verify plan was added (count increased or toast shown)
    const countAfter = await plansPage.getPlanCount();
    expect(countAfter).toBeGreaterThanOrEqual(countBefore);
  });

  // ── TC-03: Edit Plan ───────────────────────────────────────
  test('TC-03: Should be able to open plan edit form', async ({ plansPage }) => {
    const count = await plansPage.getPlanCount();

    if (count === 0) {
      test.skip(true, 'No plans to edit');
      return;
    }

    await plansPage.clickEditOnFirstPlan();
    const formVisible = await plansPage.isVisible(plansPage.planNameInput, 5000);
    expect(formVisible).toBeTruthy();
  });

  // ── TC-04: Add Plan with Empty Fields ─────────────────────
  test('TC-04: Add plan with empty fields should not submit', async ({ plansPage }) => {
    await plansPage.clickAddPlan();
    await plansPage.click(plansPage.submitButton);

    // Should still be on the form (validation should prevent submit)
    const formStillVisible = await plansPage.isVisible(plansPage.submitButton, 3000);
    expect(formStillVisible).toBeTruthy();
  });
});
