// ============================================================
// BasePage.js — Parent class for all Page Objects
// Every page extends this to get common methods
// ============================================================

class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  // ── Navigation ───────────────────────────────────────────

  async goto(path = '') {
    await this.page.goto(path);
    await this.waitForLoad();
  }

  async waitForLoad() {
    await this.page.waitForLoadState('networkidle');
  }

  async getTitle() {
    return await this.page.title();
  }

  async getCurrentUrl() {
    return this.page.url();
  }

  // ── Element Actions ──────────────────────────────────────

  async click(selector) {
    await this.page.locator(selector).first().click();
  }

  async fill(selector, value) {
    const el = this.page.locator(selector).first();
    await el.clear();
    await el.fill(value);
  }

  async getText(selector) {
    return await this.page.locator(selector).first().textContent();
  }

  async isVisible(selector, timeout = 5000) {
    try {
      await this.page.locator(selector).first().waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }

  async waitForSelector(selector, timeout = 10000) {
    await this.page.locator(selector).first().waitFor({ state: 'visible', timeout });
  }

  async waitForUrl(urlPart, timeout = 10000) {
    await this.page.waitForURL(`**${urlPart}**`, { timeout });
  }

  // ── Toast / Alert ────────────────────────────────────────

  async getToastMessage(timeout = 5000) {
    const selectors = [
      '.Toastify__toast-body',
      '[class*="toast"]',
      '[role="alert"]',
      '.alert',
      '[class*="snackbar"]',
      '[class*="notification"]',
    ];

    for (const sel of selectors) {
      try {
        const el = this.page.locator(sel).first();
        await el.waitFor({ state: 'visible', timeout: 3000 });
        return await el.textContent();
      } catch {
        continue;
      }
    }
    return null;
  }

  // ── Screenshot ───────────────────────────────────────────

  async screenshot(name) {
    await this.page.screenshot({
      path: `reports/screenshots/${name}_${Date.now()}.png`,
      fullPage: true,
    });
  }

  // ── Dropdown (React Select / custom) ────────────────────

  async selectFromDropdown(dropdownSelector, optionText) {
    await this.page.locator(dropdownSelector).click();
    // Justified: BasePage is a generic reusable helper with no knowledge of
    // the specific dropdown's panel-open selector, so we can't target a
    // precise element to wait on here.
    await this.page.waitForTimeout(500);
    await this.page.locator(`text="${optionText}"`).first().click();
  }
}

module.exports = { BasePage };
