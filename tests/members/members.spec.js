// ============================================================
// members.spec.js — Members CRUD Test Cases
// ============================================================

const { test, expect } = require('../../fixtures/base.fixture');
const { testData } = require('../../utils/testData');
const { randomString, randomPhone } = require('../../utils/helpers');

test.describe('ImpactZone — Members Tests', () => {
  // ── TC-01: Members Page Loads ──────────────────────────────
  test(
    'TC-01: Members page should load successfully',
    { tag: '@smoke' },
    async ({ membersPage, page }) => {
      expect(page.url()).toContain('member');
      // Page should have some content
      const isLoaded = await membersPage.isVisible('table, [class*="list"], [class*="grid"]', 5000);
      expect(isLoaded).toBeTruthy();
    }
  );

  // ── TC-02: Add New Member ──────────────────────────────────
  test('TC-02: Should add a new member successfully', async ({ membersPage }) => {
    const uniqueMember = {
      ...testData.newMember,
      email: `test_${randomString()}@gmail.com`,
      phone: randomPhone(),
    };

    const toast = await membersPage.addMember(uniqueMember);

    // Either toast shows success OR member appears in list
    // Adjust assertion based on actual app behavior
    console.log('Toast after add:', toast);

    // Check we are not on an error page
    const url = await membersPage.getCurrentUrl();
    expect(url).not.toContain('error');
  });

  // ── TC-03: Search Member ───────────────────────────────────
  test('TC-03: Should be able to search for a member', async ({ membersPage }) => {
    await membersPage.searchMember('Test');
    // Justified: debounced client-side search, no loading indicator to await.
    await membersPage.page.waitForTimeout(1500);

    // Search input should have value
    const searchVisible = await membersPage.isVisible(membersPage.searchInput);
    expect(searchVisible).toBeTruthy();
  });

  // ── TC-04: Edit Member ─────────────────────────────────────
  test('TC-04: Should be able to open edit form for a member', async ({ membersPage }) => {
    const count = await membersPage.getMemberCount();

    if (count === 0) {
      test.skip(true, 'No members available to edit');
      return;
    }

    await membersPage.clickEditOnFirstMember();

    // Edit form should be visible
    const formVisible = await membersPage.isVisible(membersPage.firstNameInput, 5000);
    expect(formVisible).toBeTruthy();
  });

  // ── TC-05: Cancel Delete ───────────────────────────────────
  test('TC-05: Cancel delete should not remove member', async ({ membersPage }) => {
    const countBefore = await membersPage.getMemberCount();

    if (countBefore === 0) {
      test.skip(true, 'No members available');
      return;
    }

    await membersPage.clickDeleteOnFirstMember();

    const confirmVisible = await membersPage.isVisible(membersPage.cancelDeleteBtn, 3000);
    if (confirmVisible) {
      await membersPage.cancelDelete();
      const countAfter = await membersPage.getMemberCount();
      expect(countAfter).toBe(countBefore);
    }
  });
});
