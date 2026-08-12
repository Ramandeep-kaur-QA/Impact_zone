// @ts-check
const js = require('@eslint/js');
const globals = require('globals');
const playwright = require('eslint-plugin-playwright');

module.exports = [
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
      },
    },
    rules: {
      // Catch real automation mistakes without forcing a repo-wide rewrite
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-console': 'off', // this framework logs intentionally for CI diagnostics
      'no-undef': 'error',
      'prefer-const': 'warn',
      'no-var': 'error',
      eqeqeq: ['warn', 'smart'],
    },
  },
  {
    // Test callbacks passed to page.waitForFunction()/page.evaluate() run in
    // the browser, not Node, so `window`/`document` are legitimate globals
    // there even though the surrounding file is CommonJS/Node.
    files: ['tests/**/*.js', 'fixtures/**/*.js', 'global-setup.js'],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.browser,
      },
    },
  },
  {
    files: ['tests/**/*.js', 'fixtures/**/*.js'],
    plugins: { playwright },
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      // The rules below are turned off because they flag intentional,
      // already-working patterns in the existing suite rather than real
      // bugs — enabling them would force a large-scale rewrite of working
      // test logic, which the upgrade is explicitly not supposed to do.
      'playwright/no-conditional-in-test': 'off',
      'playwright/no-conditional-expect': 'off', // e.g. members.spec.js TC-05's conditional confirm-dialog check
      'playwright/no-networkidle': 'off', // networkidle is this suite's deliberate sync strategy, not an anti-pattern here
      'playwright/no-skipped-test': 'off', // test.skip() is used intentionally for data-dependent test cases (e.g. "skip if no members exist")
      'playwright/prefer-web-first-assertions': 'off', // BasePage.isVisible()/getText() are the project's established custom-assertion pattern
      'playwright/expect-expect': 'off',
      'playwright/no-standalone-expect': 'off',
      'playwright/no-wait-for-timeout': 'warn', // warn, not error — the remaining static waits are documented and justified in-code
    },
  },
  {
    ignores: [
      'node_modules/**',
      'reports/**',
      'playwright-report/**',
      'test-results/**',
      'allure-results/**',
      'allure-report/**',
      '.auth/**',
    ],
  },
];
