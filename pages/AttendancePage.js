// ============================================================
// AttendancePage.js — Page Object for Attendance Section
// ============================================================

const { BasePage } = require('./BasePage');

class AttendancePage extends BasePage {
  constructor(page) {
    super(page);

    // ── Selectors ─────────────────────────────────────────
    this.dateInput = 'input[type="date"], input[name="date"], input[placeholder*="Date"]';
    this.memberSearch = 'input[placeholder*="Search"], input[placeholder*="Member"]';
    this.markPresentBtn =
      'button:has-text("Present"), button:has-text("Mark Present"), [class*="present-btn"]';
    this.markAbsentBtn = 'button:has-text("Absent"), button:has-text("Mark Absent")';
    this.attendanceRows = 'table tbody tr, [class*="attendance-row"]';
    this.saveButton = 'button:has-text("Save"), button[type="submit"]';
    this.attendanceStatus = '[class*="status"], [class*="badge"]';
  }

  // ── Actions ───────────────────────────────────────────────

  async selectDate(date) {
    await this.fill(this.dateInput, date);
    await this.page.keyboard.press('Enter');
    await this.waitForLoad();
  }

  async searchMember(name) {
    await this.fill(this.memberSearch, name);
    // Justified: client-side search is debounced with no loading indicator
    // to await instead.
    await this.page.waitForTimeout(1000);
  }

  async markPresent() {
    await this.page.locator(this.markPresentBtn).first().click();
    // Justified: brief buffer for the status badge's UI update animation.
    await this.page.waitForTimeout(500);
  }

  async saveAttendance() {
    await this.click(this.saveButton);
    await this.waitForLoad();
    return await this.getToastMessage();
  }

  async getAttendanceCount() {
    return await this.page.locator(this.attendanceRows).count();
  }
}

module.exports = { AttendancePage };
