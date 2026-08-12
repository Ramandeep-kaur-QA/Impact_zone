// ============================================================
// EmployeePage.js — Page Object for Employee Settings Module
// Covers: Departments, Job Title, Security Roles, Manage Employee
// ============================================================
const { BasePage } = require('./BasePage');

class EmployeePage extends BasePage {
  constructor(page) {
    super(page);

    // ── Tab selectors ────────────────────────────────────────
    this.departmentsTab = '.p-tabview-title:has-text("Departments")';
    this.jobTitleTab = '.p-tabview-title:has-text("Job Title")';
    this.securityRolesTab = '.p-tabview-title:has-text("Security Roles")';
    this.manageEmployeeTab = '.p-tabview-title:has-text("Manage Employee")';

    // ── Department form ──────────────────────────────────────
    this.addDepartmentBtn = 'button[aria-label="Add Department"]';
    this.deptTitleInput = '#title';
    this.deptCodeInput = '#departmentCode';

    // ── Job Title form ───────────────────────────────────────
    this.addJobTitleBtn = 'button[aria-label="Add Job Title"]';
    this.jobTitleInput = '#title';

    // ── Security Role form ───────────────────────────────────
    this.addSecurityRoleBtn = 'button[aria-label="Add Security Role"]';
    this.securityRoleTitleInput = '#title';
    this.selectAllCheckbox = 'label:has-text("Select All") input[type="checkbox"]';

    // ── Manage Employee form ─────────────────────────────────
    this.addEmployeeBtn = 'button[aria-label="Add Employee"]';
    this.firstNameInput = '#firstName';
    this.lastNameInput = '#lastName';
    this.employeeIdInput = 'input[name="employeeId"]';
    this.emailInput = '#email';

    // ── Picklist (Security Roles assignment) ─────────────────
    this.picklistSourceItems = '.p-picklist-source .p-picklist-item';
    this.moveToTargetBtn = 'button[aria-label="Move to Target"]';
    this.moveAllToTargetBtn = 'button[aria-label="Move All to Target"]';

    // ── Common ───────────────────────────────────────────────
    this.saveBtn = 'button[aria-label="Save"]';
    this.dropdownItem = '.p-dropdown-item';
  }

  // ── Tab Navigation ───────────────────────────────────────

  async goToDepartmentsTab() {
    await this.page.locator(this.departmentsTab).first().click();
    await this.waitForLoad();
    await this.page
      .locator('.p-tabview-panel')
      .first()
      .waitFor({ state: 'visible', timeout: 10000 });
  }

  async goToJobTitleTab() {
    await this.page.locator(this.jobTitleTab).first().click();
    await this.waitForLoad();
    await this.page
      .locator('.p-tabview-panel')
      .first()
      .waitFor({ state: 'visible', timeout: 10000 });
  }

  async goToSecurityRolesTab() {
    await this.page.locator(this.securityRolesTab).first().click();
    await this.waitForLoad();
    await this.page
      .locator('.p-tabview-panel')
      .first()
      .waitFor({ state: 'visible', timeout: 10000 });
  }

  async goToManageEmployeeTab() {
    await this.page.locator(this.manageEmployeeTab).first().click();
    await this.waitForLoad();
    await this.page
      .locator('.p-tabview-panel')
      .first()
      .waitFor({ state: 'visible', timeout: 10000 });
  }

  // ── Department Actions ───────────────────────────────────

  async clickAddDepartment() {
    await this.page.locator(this.addDepartmentBtn).click();
    await this.page.locator(this.deptTitleInput).waitFor({ state: 'visible', timeout: 5000 });
  }

  async fillDepartmentTitle(title) {
    await this.page.locator(this.deptTitleInput).fill(title);
  }

  async fillDepartmentCode(code) {
    await this.page.locator(this.deptCodeInput).fill(code);
  }

  async saveDepartment() {
    await this.page.locator(this.saveBtn).click();
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }

  async addDepartment(title, code) {
    await this.clickAddDepartment();
    await this.fillDepartmentTitle(title);
    await this.fillDepartmentCode(code);
    await this.saveDepartment();
  }

  // ── Job Title Actions ────────────────────────────────────

  async clickAddJobTitle() {
    await this.page.locator(this.addJobTitleBtn).click();
    await this.page.locator(this.jobTitleInput).waitFor({ state: 'visible', timeout: 5000 });
  }

  async fillJobTitle(title) {
    await this.page.locator(this.jobTitleInput).fill(title);
  }

  async selectDepartmentFromDropdown(departmentTitle) {
    await this.page.locator('.p-dropdown').first().click();
    await this.page.locator(this.dropdownItem).first().waitFor({ state: 'visible', timeout: 5000 });
    await this.page.locator(this.dropdownItem).filter({ hasText: departmentTitle }).first().click();
  }

  async saveJobTitle() {
    await this.page.locator(this.saveBtn).click();
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }

  async addJobTitle(title, departmentTitle) {
    await this.clickAddJobTitle();
    await this.fillJobTitle(title);
    await this.selectDepartmentFromDropdown(departmentTitle);
    await this.saveJobTitle();
  }

  // ── Security Role Actions ────────────────────────────────

  async clickAddSecurityRole() {
    await this.page.locator(this.addSecurityRoleBtn).click();
    await this.page
      .locator(this.securityRoleTitleInput)
      .waitFor({ state: 'visible', timeout: 5000 });
  }

  async fillSecurityRoleTitle(title) {
    await this.page.locator(this.securityRoleTitleInput).fill(title);
  }

  async clickSelectAllPermissions() {
    const checkbox = this.page.locator(this.selectAllCheckbox).first();
    await checkbox.click();
    await checkbox.waitFor({ state: 'attached' });
  }

  async saveSecurityRole() {
    await this.page.locator(this.saveBtn).click();
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }

  async addSecurityRole(title) {
    await this.clickAddSecurityRole();
    await this.fillSecurityRoleTitle(title);
    await this.clickSelectAllPermissions();
    await this.saveSecurityRole();
  }

  // ── Manage Employee Actions ──────────────────────────────

  async clickAddEmployee() {
    await this.page.locator(this.addEmployeeBtn).click();
    await this.page.locator(this.firstNameInput).waitFor({ state: 'visible', timeout: 5000 });
  }

  async fillFirstName(name) {
    await this.page.locator(this.firstNameInput).fill(name);
  }

  async fillLastName(name) {
    await this.page.locator(this.lastNameInput).fill(name);
  }

  async selectJobTitleFromDropdown(jobTitle) {
    await this.page
      .locator('.p-dropdown')
      .filter({ has: this.page.locator('[data-pc-section="input"]:has-text("Select Job Title")') })
      .click();
    await this.page.locator(this.dropdownItem).first().waitFor({ state: 'visible', timeout: 5000 });
    await this.page.locator(this.dropdownItem).filter({ hasText: jobTitle }).first().click();
  }

  async fillEmployeeId(id) {
    await this.page.locator(this.employeeIdInput).fill(id);
  }

  async fillEmail(email) {
    await this.page.locator(this.emailInput).fill(email);
  }

  // Select first N items from picklist and move to target
  async assignSecurityRoles(count = 5) {
    const items = this.page.locator(this.picklistSourceItems);
    const total = await items.count();
    const selectCount = Math.min(count, total);

    for (let i = 0; i < selectCount; i++) {
      if (i === 0) {
        await items.nth(i).click();
      } else {
        await items.nth(i).click({ modifiers: ['Control'] });
      }
      // Justified wait: no DOM/visibility signal exists between rapid
      // ctrl+click multi-selects on this PrimeReact picklist, so a short
      // pause avoids racing the widget's internal selection state.
      await this.page.waitForTimeout(300);
    }

    // Move selected items to target (left → right)
    await this.page.locator(this.moveToTargetBtn).click();
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }

  async saveEmployee() {
    await this.page.locator(this.saveBtn).click();
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }

  async addEmployee({ firstName, lastName, jobTitle, employeeId, email, roleCount = 5 }) {
    await this.clickAddEmployee();
    await this.fillFirstName(firstName);
    await this.fillLastName(lastName);
    await this.selectJobTitleFromDropdown(jobTitle);
    await this.fillEmployeeId(employeeId);
    await this.fillEmail(email);
    await this.assignSecurityRoles(roleCount);
    await this.saveEmployee();
  }
}

module.exports = { EmployeePage };
