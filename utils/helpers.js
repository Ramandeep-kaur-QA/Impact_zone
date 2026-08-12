// ============================================================
// helpers.js — Reusable utility functions
// ============================================================

/**
 * Wait for a toast/snackbar notification and return its text
 * @param {import('@playwright/test').Page} page
 * @param {number} timeout
 */
async function getToastMessage(page, timeout = 5000) {
  // Common toast selectors — update if your app uses different ones
  const toastSelectors = [
    '.toast-message',
    '.Toastify__toast-body',
    '[class*="toast"]',
    '[class*="snackbar"]',
    '[class*="notification"]',
    '.alert',
    '[role="alert"]',
  ];

  for (const selector of toastSelectors) {
    try {
      const toast = page.locator(selector).first();
      await toast.waitFor({ state: 'visible', timeout: 2000 });
      return await toast.textContent();
    } catch {
      continue;
    }
  }
  return null;
}

/**
 * Wait for page to fully load (no network activity)
 * @param {import('@playwright/test').Page} page
 */
async function waitForPageLoad(page) {
  await page.waitForLoadState('networkidle');
}

/**
 * Take a named screenshot
 * @param {import('@playwright/test').Page} page
 * @param {string} name
 */
async function takeScreenshot(page, name) {
  await page.screenshot({
    path: `reports/screenshots/${name}_${Date.now()}.png`,
    fullPage: true,
  });
}

/**
 * Clear and type into an input field
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 * @param {string} value
 */
async function clearAndType(page, selector, value) {
  const field = page.locator(selector);
  await field.click();
  (await field.selectAll) ? field.selectAll() : page.keyboard.press('Control+A');
  await page.keyboard.press('Backspace');
  await field.fill(value);
}

/**
 * Select from dropdown by visible text
 * @param {import('@playwright/test').Page} page
 * @param {string} dropdownSelector
 * @param {string} optionText
 */
async function selectDropdownOption(page, dropdownSelector, optionText) {
  await page.locator(dropdownSelector).click();
  await page.locator(`text="${optionText}"`).first().click();
}

/**
 * Check if element is visible on page
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 */
async function isVisible(page, selector) {
  try {
    return await page.locator(selector).isVisible({ timeout: 3000 });
  } catch {
    return false;
  }
}

/**
 * Generate random string (for unique data)
 * @param {number} length
 */
function randomString(length = 6) {
  return Math.random()
    .toString(36)
    .substring(2, 2 + length);
}

/**
 * Generate random phone number
 */
function randomPhone() {
  return (
    '9' +
    Math.floor(Math.random() * 1000000000)
      .toString()
      .padStart(9, '0')
  );
}

module.exports = {
  getToastMessage,
  waitForPageLoad,
  takeScreenshot,
  clearAndType,
  selectDropdownOption,
  isVisible,
  randomString,
  randomPhone,
};
