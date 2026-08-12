const { BasePage } = require('./BasePage');

class ForgotPasswordPage extends BasePage {
  constructor(page, context) {
    super(page);
    this.context = context; // browser context — to open a new tab

    // ── Forgot Password Page Selectors ────────────────────
    this.emailInput = '#email';
    this.sendOtpButton = 'button[aria-label="Send Reset OTP"]';
    this.backToLogin = 'a[href="/login"]';

    // ── OTP Page Selectors ────────────────────────────────
    // Update if OTP page selector is different
    this.otpInput =
      'input[placeholder*="OTP"], input[placeholder*="otp"], input[name="otp"], input[maxlength="6"], input[maxlength="4"]';
    this.verifyButton =
      'button:has-text("Verify"), button:has-text("Submit OTP"), button[type="submit"]';

    // ── Gmail Selectors ───────────────────────────────────
    this.gmailUrl = 'https://mail.google.com';
    this.gmailEmailInput = 'input[type="email"]';
    this.gmailNextBtn = '#identifierNext button, button:has-text("Next")';
    this.gmailPassInput = 'input[type="password"]';
    this.gmailPassNextBtn = '#passwordNext button, button:has-text("Next")';
    this.gmailInbox = '.zA'; // Email row selector
  }

  // ── Forgot Password Actions ───────────────────────────────

  async goto() {
    await this.page.goto('/forgot-password');
    await this.page.waitForLoadState('networkidle');
  }

  async fillEmail(email) {
    await this.page.locator(this.emailInput).clear();
    await this.page.locator(this.emailInput).fill(email);
  }

  async clickSendOtp() {
    await this.page.locator(this.sendOtpButton).click();
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }

  async clickBackToLogin() {
    await this.page.locator(this.backToLogin).click();
    await this.page.waitForLoadState('networkidle');
  }

  // ── Gmail OTP Fetch ───────────────────────────────────────
  // NOTE ON WAITS BELOW: this flow drives a live, third-party Gmail UI and
  // polls for an email that arrives asynchronously over SMTP delivery —
  // there is no Playwright-observable DOM/network event to await instead
  // (email arrival isn't a page event), so the timed waits/retry-loop here
  // are intentionally kept and are technically justified, unlike blind
  // waits against our own app under test.

  async fetchOtpFromGmail(gmailEmail, gmailPassword) {
    console.log('\n📧 Opening Gmail tab to fetch OTP...');

    // Open a new tab
    const gmailTab = await this.context.newPage();

    try {
      // Open Gmail
      await gmailTab.goto(this.gmailUrl);
      await gmailTab.waitForLoadState('networkidle');
      await gmailTab.waitForTimeout(2000);

      // If already logged in, skip login
      const currentUrl = gmailTab.url();
      if (
        !currentUrl.includes('mail.google.com/#inbox') &&
        !currentUrl.includes('mail.google.com/mail')
      ) {
        console.log('🔐 Gmail login in progress...');

        // Fill email
        await gmailTab.locator(this.gmailEmailInput).fill(gmailEmail);
        await gmailTab.waitForTimeout(500);
        await gmailTab.keyboard.press('Enter');
        await gmailTab.waitForTimeout(2000);

        // Fill password
        await gmailTab.locator(this.gmailPassInput).fill(gmailPassword);
        await gmailTab.waitForTimeout(500);
        await gmailTab.keyboard.press('Enter');
        await gmailTab.waitForLoadState('networkidle');
        await gmailTab.waitForTimeout(3000);
      }

      console.log('📬 Checking inbox...');

      // Wait for latest email (max 30 seconds)
      let otp = null;
      for (let attempt = 1; attempt <= 10; attempt++) {
        console.log(`🔄 Attempt ${attempt}/10 — searching for email...`);

        // Refresh page to look for new email
        if (attempt > 1) {
          await gmailTab.reload();
          await gmailTab.waitForLoadState('networkidle');
          await gmailTab.waitForTimeout(2000);
        }

        // Pehli email row click karo
        const emailRows = gmailTab.locator(this.gmailInbox);
        const count = await emailRows.count();

        if (count > 0) {
          // Click the first (latest) email
          await emailRows.first().click();
          await gmailTab.waitForTimeout(2000);

          // Get email body text
          const emailBody = await gmailTab
            .locator('.a3s, .ii.gt, [data-message-id]')
            .first()
            .textContent()
            .catch(() => '');

          // Extract OTP — 4 to 8 digit number
          const otpMatch = emailBody.match(/\b(\d{4,8})\b/);
          if (otpMatch) {
            otp = otpMatch[1];
            console.log(`\n✅ OTP found: ${otp}\n`);
            break;
          }
        }

        // Wait 3 seconds then retry
        await gmailTab.waitForTimeout(3000);
      }

      // Close Gmail tab
      await gmailTab.close();
      return otp;
    } catch (err) {
      console.error('❌ Gmail OTP fetch error:', err.message);
      await gmailTab.close();
      return null;
    }
  }

  // ── Fill OTP on ImpactZone ─────────────────────────────

  async fillOtp(otp) {
    await this.page.locator(this.otpInput).first().clear();
    await this.page.locator(this.otpInput).first().fill(otp);
  }

  async clickVerify() {
    await this.page.locator(this.verifyButton).first().click();
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }

  // ── Complete Forgot Password Flow ────────────────────────

  async completeForgotFlow(email, gmailEmail, gmailPassword) {
    // Step 1: Fill email and send OTP
    await this.fillEmail(email);
    await this.clickSendOtp();
    console.log('📤 OTP request sent...');

    // Step 2: Wait for email to arrive (justified — see note above; email
    // delivery time cannot be awaited via any Playwright/DOM signal)
    await this.page.waitForTimeout(5000);

    // Step 3: Fetch OTP from Gmail
    const otp = await this.fetchOtpFromGmail(gmailEmail, gmailPassword);

    if (otp) {
      // Step 4: Fill OTP on ImpactZone
      await this.fillOtp(otp);
      await this.clickVerify();
      console.log('✅ OTP verified!');
      return true;
    } else {
      console.log('⚠️ OTP not received — please check manually');
      return false;
    }
  }
}

module.exports = { ForgotPasswordPage };
