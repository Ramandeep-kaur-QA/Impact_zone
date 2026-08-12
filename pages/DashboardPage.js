// ============================================================
// DashboardPage.js — Page Object for Dashboard
// ============================================================
const { BasePage } = require('./BasePage');
class DashboardPage extends BasePage {
  constructor(page) {
    super(page);
    // ── Selectors ─────────────────────────────────────────
    this.sidebar = '[class*="sidebar"], nav, [class*="sidenav"]';
    this.dashboardHeading = 'h1, [class*="dashboard-title"], [class*="page-title"]';
    this.logoutButton = 'button:has-text("Logout"), a:has-text("Logout"), [class*="logout"]';
    this.profileMenu = '[class*="profile"], [class*="user-menu"], [class*="avatar"]';
    this.totalMembers = '[class*="members-count"], [class*="total-members"]';
    // Sidebar navigation links
    this.navMembers = 'a:has-text("Members"), [href*="member"]';
    this.navPlans = 'a:has-text("Plans"), a:has-text("Packages"), [href*="plan"]';
    this.navPayments = 'a:has-text("Payments"), [href*="payment"]';
    this.navAttendance = 'a:has-text("Attendance"), [href*="attendance"]';
    this.navReports = 'a:has-text("Reports"), [href*="report"]';
    this.navSettings = 'span[title="Settings"]';
  }
  // ── Actions ───────────────────────────────────────────────
  async isDashboardLoaded() {
    return await this.isVisible(this.sidebar, 5000);
  }
  async logout() {
    const profileVisible = await this.isVisible(this.profileMenu, 2000);
    if (profileVisible) {
      await this.click(this.profileMenu);
      // Justified: waits for the profile dropdown menu's open animation
      // before the logout button becomes clickable.
      await this.page.waitForTimeout(500);
    }
    await this.click(this.logoutButton);
    await this.waitForUrl('/login');
  }
  async goToMembers() {
    await this.click(this.navMembers);
    await this.waitForLoad();
  }
  async goToPlans() {
    await this.click(this.navPlans);
    await this.waitForLoad();
  }
  async goToPayments() {
    await this.click(this.navPayments);
    await this.waitForLoad();
  }
  async goToAttendance() {
    await this.click(this.navAttendance);
    await this.waitForLoad();
  }
  async goToSettings() {
    await this.page.locator(this.navSettings).first().click();
    await this.waitForLoad();
    // Justified: Settings panel render includes a client-side transition
    // with no reliable element/network signal to await instead.
    await this.page.waitForTimeout(1000);
  }
}
module.exports = { DashboardPage };
