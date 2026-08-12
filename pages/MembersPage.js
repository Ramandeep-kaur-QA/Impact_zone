// ============================================================
// MembersPage.js — Page Object for Members Section
// ============================================================

const { BasePage } = require('./BasePage');

class MembersPage extends BasePage {
  constructor(page) {
    super(page);

    // ── List Page Selectors ───────────────────────────────
    this.addMemberButton =
      'button:has-text("Add Member"), button:has-text("Add"), a:has-text("Add Member"), [class*="add-member"]';
    this.searchInput =
      'input[placeholder*="Search"], input[type="search"], [class*="search"] input';
    this.memberTableRows =
      'table tbody tr, [class*="member-list"] [class*="row"], [class*="member-card"]';
    this.memberName = 'td:nth-child(1), [class*="member-name"]';
    this.editButton = 'button:has-text("Edit"), [class*="edit-btn"], [title="Edit"]';
    this.deleteButton = 'button:has-text("Delete"), [class*="delete-btn"], [title="Delete"]';
    this.viewButton = 'button:has-text("View"), [class*="view-btn"], [title="View"]';

    // ── Add/Edit Form Selectors ───────────────────────────
    // Update these after inspecting the Add Member form
    this.firstNameInput = 'input[name="firstName"], input[placeholder*="First Name"]';
    this.lastNameInput = 'input[name="lastName"], input[placeholder*="Last Name"]';
    this.emailInput = 'input[name="email"], input[type="email"], input[placeholder*="Email"]';
    this.phoneInput =
      'input[name="phone"], input[name="mobile"], input[placeholder*="Phone"], input[placeholder*="Mobile"]';
    this.genderDropdown =
      'select[name="gender"], [class*="gender"] [class*="dropdown"], [placeholder*="Gender"]';
    this.dobInput =
      'input[name="dob"], input[name="dateOfBirth"], input[type="date"], input[placeholder*="Date"]';
    this.addressInput =
      'input[name="address"], textarea[name="address"], input[placeholder*="Address"]';
    this.submitButton =
      'button[type="submit"], button:has-text("Save"), button:has-text("Submit"), button:has-text("Add")';
    this.cancelButton = 'button:has-text("Cancel")';

    // ── Confirmation Modal ────────────────────────────────
    this.confirmDeleteBtn =
      'button:has-text("Confirm"), button:has-text("Yes"), button:has-text("Delete")';
    this.cancelDeleteBtn = 'button:has-text("No"), button:has-text("Cancel")';
  }

  // ── Actions ───────────────────────────────────────────────

  async clickAddMember() {
    await this.click(this.addMemberButton);
    await this.waitForLoad();
  }

  async fillMemberForm(memberData) {
    const { firstName, lastName, email, phone, dob, address } = memberData;
    if (firstName) await this.fill(this.firstNameInput, firstName);
    if (lastName) await this.fill(this.lastNameInput, lastName);
    if (email) await this.fill(this.emailInput, email);
    if (phone) await this.fill(this.phoneInput, phone);
    if (dob) await this.fill(this.dobInput, dob);
    if (address) await this.fill(this.addressInput, address);
  }

  async submitMemberForm() {
    await this.click(this.submitButton);
    await this.waitForLoad();
  }

  /**
   * Full flow: add a new member
   */
  async addMember(memberData) {
    await this.clickAddMember();
    await this.fillMemberForm(memberData);
    await this.submitMemberForm();
    return await this.getToastMessage();
  }

  async searchMember(name) {
    await this.fill(this.searchInput, name);
    // Justified: client-side search is debounced with no loading indicator
    // to await instead.
    await this.page.waitForTimeout(1000);
  }

  async getMemberCount() {
    const rows = this.page.locator(this.memberTableRows);
    return await rows.count();
  }

  async clickEditOnFirstMember() {
    await this.page.locator(this.editButton).first().click();
    await this.waitForLoad();
  }

  async clickDeleteOnFirstMember() {
    await this.page.locator(this.deleteButton).first().click();
    // Justified: brief buffer for the confirmation dialog's open animation.
    await this.page.waitForTimeout(500);
  }

  async confirmDelete() {
    await this.click(this.confirmDeleteBtn);
    await this.waitForLoad();
  }

  async cancelDelete() {
    await this.click(this.cancelDeleteBtn);
  }

  async isMemberVisible(name) {
    return await this.isVisible(`text="${name}"`);
  }
}

module.exports = { MembersPage };
