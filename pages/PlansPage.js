// ============================================================
// PlansPage.js — Page Object for Plans/Packages Section
// ============================================================

const { BasePage } = require('./BasePage');

class PlansPage extends BasePage {
  constructor(page) {
    super(page);

    // ── List Page Selectors ───────────────────────────────
    this.addPlanButton =
      'button:has-text("Add Plan"), button:has-text("Add Package"), button:has-text("Add"), a:has-text("Add Plan")';
    this.planTableRows =
      'table tbody tr, [class*="plan-list"] [class*="row"], [class*="plan-card"]';
    this.editButton = 'button:has-text("Edit"), [class*="edit"]';
    this.deleteButton = 'button:has-text("Delete"), [class*="delete"]';

    // ── Add/Edit Form Selectors ───────────────────────────
    this.planNameInput =
      'input[name="name"], input[name="planName"], input[placeholder*="Plan Name"], input[placeholder*="Name"]';
    this.durationInput = 'input[name="duration"], input[placeholder*="Duration"]';
    this.priceInput =
      'input[name="price"], input[name="amount"], input[placeholder*="Price"], input[placeholder*="Amount"]';
    this.descriptionInput =
      'input[name="description"], textarea[name="description"], input[placeholder*="Description"]';
    this.submitButton = 'button[type="submit"], button:has-text("Save"), button:has-text("Submit")';

    // ── Confirmation ──────────────────────────────────────
    this.confirmDeleteBtn = 'button:has-text("Confirm"), button:has-text("Yes")';
  }

  // ── Actions ───────────────────────────────────────────────

  async clickAddPlan() {
    await this.click(this.addPlanButton);
    await this.waitForLoad();
  }

  async fillPlanForm(planData) {
    const { name, duration, price, description } = planData;
    if (name) await this.fill(this.planNameInput, name);
    if (duration) await this.fill(this.durationInput, duration);
    if (price) await this.fill(this.priceInput, price);
    if (description) await this.fill(this.descriptionInput, description);
  }

  async submitPlanForm() {
    await this.click(this.submitButton);
    await this.waitForLoad();
  }

  async addPlan(planData) {
    await this.clickAddPlan();
    await this.fillPlanForm(planData);
    await this.submitPlanForm();
    return await this.getToastMessage();
  }

  async getPlanCount() {
    return await this.page.locator(this.planTableRows).count();
  }

  async clickEditOnFirstPlan() {
    await this.page.locator(this.editButton).first().click();
    await this.waitForLoad();
  }

  async clickDeleteOnFirstPlan() {
    await this.page.locator(this.deleteButton).first().click();
    // Justified: brief buffer for the confirmation dialog's open animation.
    await this.page.waitForTimeout(500);
  }

  async confirmDelete() {
    await this.click(this.confirmDeleteBtn);
    await this.waitForLoad();
  }
}

module.exports = { PlansPage };
