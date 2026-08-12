const { BasePage } = require('./BasePage');

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.emailInput = '#email';
    this.passwordInput = 'input[name="password"]';
    this.rememberMe = '#rememberMe';
    this.loginButton = 'button[aria-label="Log In"]';
    this.errorMessage = '.p-message-error, [class*="error"], [role="alert"], .p-toast-message';
  }

  async goto() {
    await this.page.goto('/login');
    await this.page.waitForLoadState('networkidle');
  }

  async fillEmail(email) {
    await this.page.locator(this.emailInput).clear();
    await this.page.locator(this.emailInput).fill(email);
  }

  async fillPassword(password) {
    await this.page.locator(this.passwordInput).clear();
    await this.page.locator(this.passwordInput).fill(password);
  }

  async checkRememberMe() {
    const cb = this.page.locator(this.rememberMe);
    const isChecked = await cb.isChecked();
    if (!isChecked) await cb.check();
  }

  async uncheckRememberMe() {
    const cb = this.page.locator(this.rememberMe);
    const isChecked = await cb.isChecked();
    if (isChecked) await cb.uncheck();
  }

  async clickLogin() {
    await this.page.locator(this.loginButton).click();
    // Login can either navigate away (success) or stay put and show an
    // error (failure), so we can't wait on a URL change here. Waiting for
    // the network to settle is a real signal instead of a blind timeout.
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }

  async login(email, password) {
    await this.goto();
    await this.fillEmail(email);
    await this.fillPassword(password);
    await this.clickLogin();
  }

  async getErrorMessage() {
    try {
      const el = this.page.locator(this.errorMessage).first();
      await el.waitFor({ state: 'visible', timeout: 4000 });
      return await el.textContent();
    } catch {
      return null;
    }
  }

  async isLoggedIn() {
    return !this.page.url().includes('/login');
  }
}

module.exports = { LoginPage };
