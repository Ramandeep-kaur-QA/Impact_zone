# ImpactZone Automation

A Playwright end-to-end automation framework for the ImpactZone Gym
Management App, covering Auth (login/logout/forgot-password), Settings &
Employee management, Members, Plans, and Attendance.

---

## Table of Contents

- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Setup](#environment-setup)
- [Running Tests](#running-tests)
- [Debugging](#debugging)
- [Reports](#reports)
- [Allure Reporting](#allure-reporting)
- [Docker](#docker)
- [CI/CD](#cicd)
- [Linting & Formatting](#linting--formatting)
- [Pre-commit Hooks](#pre-commit-hooks)
- [Project Structure](#project-structure)
- [Adding New Page Objects](#adding-new-page-objects)
- [Adding New Tests](#adding-new-tests)
- [Synchronization Strategy](#synchronization-strategy)
- [Troubleshooting](#troubleshooting)

---

## Architecture

- **Page Object Model** — one class per app section under `pages/`, all
  extending a shared `BasePage` for common actions (click, fill, toast
  detection, screenshots).
- **Fixtures** — `fixtures/base.fixture.js` extends Playwright's `test`
  with an `authenticatedPage` and ready-to-use Page Object fixtures
  (`membersPage`, `plansPage`, `attendancePage`, `employeePage`,
  `forgotPasswordPage`), so specs don't repeat login/navigation boilerplate.
- **Global setup** — `global-setup.js` logs in once before the whole run
  and persists the session to `.auth/session.json` (used via
  `storageState` in `playwright.config.js`), so most specs start already
  authenticated. Two specs (`login.spec.js`, `logout.spec.js`) intentionally
  manage their own browser context to test the login/logout flow itself.
- **Test data** — centralized in `utils/testData.js`; reusable helpers
  (toast detection, random data generators) in `utils/helpers.js`.

## Prerequisites

- **Node.js 18+** (LTS recommended)
- **npm** (ships with Node.js)
- **Git**
- Windows, macOS, or Linux — this project is verified to extract and run
  on Windows via VS Code + a standard terminal.

## Installation

```bash
git clone <your-repo-url>
cd impactzone-automation
npm install
npx playwright install
```

`npx playwright install` downloads the browser binaries Playwright needs
(Chromium, by default, per `playwright.config.js`). Run
`npx playwright install --with-deps` on a fresh Linux machine to also
install required OS-level dependencies.

## Environment Setup

1. Copy the example environment file:

   ```bash
   cp .env.example .env
   ```

2. Fill in your real values in `.env`:

   ```env
  BASE_URL=https://impactzonev2.appdeft.in
  ADMIN_EMAIL=admin@example.com
  ADMIN_PASSWORD=changeme
   SLOW_MO=0
   GMAIL_EMAIL=your-gmail@example.com
   GMAIL_PASSWORD=your-gmail-app-password
   ```

   `.env` is git-ignored and must **never** be committed. `GMAIL_EMAIL` /
   `GMAIL_PASSWORD` are only needed if you exercise the Forgot Password →
   OTP flow in `pages/ForgotPasswordPage.js`.

## Running Tests

```bash
npm test                  # full suite
npm run test:auth         # tests/auth/ only
npm run test:members      # tests/members/ only
npm run test:plans        # tests/plans/ only
npm run test:attendance   # tests/attendance/ only

npm run test:smoke        # tests tagged @smoke (fast happy-path subset)
npm run test:regression   # full suite (alias, for CI naming clarity)

npm run test:headed       # run with a visible browser window
npm run test:ui           # Playwright's interactive UI mode
npm run test:debug        # Playwright Inspector, step through actions
```

> The suite runs with a single worker and `fullyParallel: false` on
> purpose — several specs depend on state created by earlier ones (the
> saved login session, settings created in `employee-flow.spec.js`, etc.).

### Running a single file or test

```bash
npx playwright test tests/auth/login.spec.js
npx playwright test -g "TC-16 Positive"
```

## Debugging

- `npm run test:debug` opens the Playwright Inspector and pauses before
  each action.
- `npm run test:ui` opens Playwright's UI mode for a full timeline/trace
  view while iterating.
- On failure, check `reports/test-results/<test-name>/` for
  `error-context.md`, a screenshot, and (if it was a retry) a trace and
  video — see [Reports](#reports).

## Reports

Three report formats are produced automatically on every run
(configured in `playwright.config.js`):

| Report | Location | Open with |
|---|---|---|
| Playwright HTML | `reports/html-report/` | `npm run report` |
| JSON | `reports/results.json` | any JSON viewer / CI parsing |
| Allure results (raw) | `reports/allure-results/` | see below |

Failure artifacts (screenshots, videos, traces) land in
`reports/test-results/<test-name>/`.

## Allure Reporting

```bash
npm run allure:generate   # build a static HTML report into reports/allure-report/
npm run allure:open       # open the generated report in your browser
npm run allure:serve      # generate + serve in one step (no separate open)
```

Allure needs a JRE available on PATH (the `allure-commandline` npm package
bundles the CLI, but Allure itself is Java-based) — install a JRE if
`allure:generate` fails with a Java-not-found error.

## Docker

Run the whole suite in a container with matching Playwright/browser
versions, independent of what's installed on your host:

```bash
docker compose build
npm run test:docker
```

`docker-compose.yml` reads configuration from your local `.env` via
`env_file` — no credentials are baked into the image or the Dockerfile.
Reports are volume-mounted back to `./reports` on the host.

## CI/CD

`.github/workflows/playwright.yml` runs on every push/PR to `main` or
`master`:

1. Checkout → Setup Node 20 → `npm ci`
2. `npx playwright install --with-deps chromium`
3. `npx playwright test` (headless, single retry — see
   [Synchronization Strategy](#synchronization-strategy))
4. Generates the Allure report
5. Uploads the Playwright HTML report, Allure report, and any failure
   artifacts (screenshots/videos/traces) even if tests fail

Configure these repository secrets before running in CI:
`BASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `GMAIL_EMAIL`,
`GMAIL_PASSWORD`. Nothing sensitive is stored in the workflow file itself.

### GitHub Repository Secrets

To run tests in GitHub Actions, add the required repository secrets:

1. Open your repository on GitHub.
2. Go to Settings → Secrets and variables → Actions.
3. Click "New repository secret".
4. Create the following secrets (values come from your environment):
  - `BASE_URL` (e.g. https://impactzonev2.appdeft.in)
  - `ADMIN_EMAIL`
  - `ADMIN_PASSWORD`
  - `GMAIL_EMAIL` (optional)
  - `GMAIL_PASSWORD` (optional)

The workflow references these as `secrets.BASE_URL`, etc. Do NOT commit
any secret values to the repository or share them in PRs.

## Linting & Formatting

```bash
npm run lint          # ESLint (flat config, eslint.config.js)
npm run lint:fix       # auto-fix what ESLint can
npm run format         # Prettier — write mode
npm run format:check   # Prettier — check only, no writes (used in CI-style checks)
```

ESLint uses `eslint-plugin-playwright` for the `tests/` and `fixtures/`
folders, tuned to flag real mistakes (unused vars, `==` vs `===`, `var`
usage, `no-wait-for-timeout` as a **warning**, not an error, since a
handful of documented, justified static waits remain — see below) without
being so strict it breaks the existing suite.

## Pre-commit Hooks

Husky + lint-staged run automatically on `git commit`:

- ESLint `--fix` and Prettier on staged `*.js` files
- Prettier on staged `*.json` / `*.md` / `*.yml` files

The **full Playwright suite does not run on commit** — that would make
every commit slow and depends on a live app/network. Full runs happen via
`npm test` locally or in CI.

First-time setup (already wired via the `prepare` script, but if hooks
aren't firing):

```bash
npx husky init
```

## Project Structure

```text
impactzone-automation/
├── tests/                    # Spec files, grouped by module
│   ├── auth/                 # login, logout, settings/employee flow
│   ├── members/
│   ├── plans/
│   └── attendance/
├── pages/                    # Page Object Model classes
│   ├── BasePage.js           # shared actions (click, fill, toast, screenshot)
│   ├── LoginPage.js
│   ├── DashboardPage.js
│   ├── MembersPage.js
│   ├── PlansPage.js
│   ├── AttendancePage.js
│   ├── EmployeePage.js
│   └── ForgotPasswordPage.js
├── fixtures/
│   └── base.fixture.js       # authenticatedPage + Page Object fixtures
├── utils/
│   ├── testData.js           # centralized test data
│   └── helpers.js            # reusable helper functions
├── global-setup.js           # one-time login → .auth/session.json
├── playwright.config.js
├── docs/
│   └── MCP.md                # optional AI-assisted automation setup
├── .github/workflows/
│   └── playwright.yml
├── Dockerfile
├── docker-compose.yml
├── eslint.config.js
├── .prettierrc / .prettierignore
├── .husky/pre-commit
├── .env.example
├── TEST_CASES.md
└── README.md
```

## Adding New Page Objects

1. Create `pages/YourPage.js` extending `BasePage`:

   ```js
   const { BasePage } = require('./BasePage');

   class YourPage extends BasePage {
     constructor(page) {
       super(page);
       this.someButton = 'button:has-text("Do Thing")';
     }

     async doThing() {
       await this.click(this.someButton);
       await this.waitForLoad();
     }
   }

   module.exports = { YourPage };
   ```

2. Prefer resilient selectors — `getByRole`, `getByLabel`, `getByText`,
   `getByTestId` — over brittle XPath or deep CSS chains, where the app
   markup supports it.
3. If the page needs an authenticated session, add a fixture for it in
   `fixtures/base.fixture.js` following the existing `membersPage` /
   `plansPage` pattern.

## Adding New Tests

1. Put the spec under `tests/<module>/`, creating a new module folder if
   needed.
2. Import from the fixture, not raw `@playwright/test`, unless you
   specifically need to manage your own browser context (as
   `login.spec.js` / `logout.spec.js` do, to test the auth flow itself):

   ```js
   const { test, expect } = require('../../fixtures/base.fixture');
   ```

3. Use web-first assertions (`expect(locator).toBeVisible()`,
   `.toBeEnabled()`, etc.) and locator auto-waiting instead of
   `page.waitForTimeout(...)`. See the next section for the few cases
   where a static wait is still justified.
4. Tag fast, critical-path tests with `{ tag: '@smoke' }` (second
   argument to `test(...)`) so they're picked up by `npm run test:smoke`.

## Synchronization Strategy

This upgrade replaced unnecessary `page.waitForTimeout(...)` calls
throughout the framework with real Playwright synchronization:
`waitForURL`, `locator.waitFor({ state: 'visible' })`,
`waitForLoadState('networkidle')`, and web-first assertions like
`expect(checkbox).toBeChecked()`.

A small number of static waits remain, each with an inline comment
explaining why — they fall into these categories:

- **Third-party UI outside our control** — the Gmail OTP flow in
  `ForgotPasswordPage.js` drives a live Gmail login/inbox with a
  documented retry loop, since email delivery has no Playwright-observable
  signal to await.
- **No DOM signal exists between rapid interactions** — e.g. multi-select
  clicks on a PrimeReact picklist with Ctrl held, where there's no
  visibility/attribute change to wait on between clicks.
- **Debounced client-side search boxes** with no loading indicator.
- **Generic reusable helpers** (`BasePage.selectFromDropdown`) that, by
  design, don't know the specific next-element selector for every caller.

None of these were left in place to "hide" a synchronization problem —
each was evaluated and kept only where no better signal was available.

## Troubleshooting

**`Executable doesn't exist` / browser launch error**
Run `npx playwright install` (or `--with-deps` on Linux).

**Tests fail immediately with a login error**
Check `.env` — `ADMIN_EMAIL` / `ADMIN_PASSWORD` must be valid for
`BASE_URL`. `global-setup.js` runs once before the whole suite and the
saved session is reused by most specs.

**`allure: command not found` / Java error during `allure:generate`**
Allure's CLI needs a JRE. Install one (e.g. `apt install default-jre` /
`brew install openjdk`) and ensure it's on `PATH`.

**Tests pass locally but fail in CI**
Confirm the same repository secrets (`BASE_URL`, `ADMIN_EMAIL`, etc.) are
set in GitHub Actions, and that CI is reachable to `BASE_URL` (no VPN/IP
allowlist blocking the runner).

**A test that used to pass now fails**
Check `reports/test-results/<test-name>/error-context.md` and the
screenshot/trace first. Triage as a framework, application, or
selector issue (see `TEST_CASES.md`) before changing the test itself.
