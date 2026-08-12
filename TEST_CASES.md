# Test Cases — ImpactZone Automation

This document traces every automated test case currently in the suite back
to its Playwright spec file. It reflects tests that **already exist** in
the codebase — nothing here was invented. Status reflects the last known
local run captured in `reports/test-results/` at the time of this upgrade;
re-run the suite to get current results (`npm test`, then `npm run report`
or `npm run allure:open`).

Legend: ✅ Passing last known run · ⚠️ Failing last known run (see notes) · ➖ Not yet run in this environment

---

## Module: Auth — Login & Forgot Password
**File:** `tests/auth/login.spec.js`
**Preconditions:** App reachable at `BASE_URL`; no prior session (fresh browser context, no `storageState`).

| Test ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| TC-01 | Wrong password | Fill valid email + wrong password, click Log In | Stays on `/login` | ➖ |
| TC-02 | Wrong email | Fill wrong email + valid password, click Log In | Stays on `/login` | ➖ |
| TC-03 | Both fields empty | Click Log In with no input | Stays on `/login` | ➖ |
| TC-04 | Empty email only | Fill password only, click Log In | Stays on `/login` | ➖ |
| TC-05 | Empty password only | Fill email only, click Log In | Stays on `/login` | ➖ |
| TC-06 | Invalid email format | Fill malformed email + valid password | Stays on `/login` | ➖ |
| TC-07 | SQL injection attempt | Fill `admin OR 1=1` in both fields | Stays on `/login` | ➖ |
| TC-08 | Spaces only | Fill both fields with whitespace | Stays on `/login` | ➖ |
| TC-09 | Wrong email + wrong password | Fill both incorrectly | Stays on `/login` | ➖ |
| TC-10 | Forgot Password link | Click "Forgot Password" link from login | Navigates to `/forgot-password` | ➖ |
| TC-11 | Forgot: empty email | Submit OTP request with no email | Stays on `/forgot-password` | ➖ |
| TC-12 | Forgot: invalid email format | Submit malformed email | Stays on `/forgot-password` | ➖ |
| TC-13 | Forgot: unknown email | Submit an email that doesn't exist | Stays on `/forgot-password` | ➖ |
| TC-14 | Forgot: spaces only | Submit whitespace-only email | Stays on `/forgot-password` | ➖ |
| TC-15 | Forgot: Back to Login | Click "Back to Login" | Returns to `/login` | ➖ |
| TC-16 `@smoke` | Valid login | Fill valid credentials, click Log In | Navigates away from `/login`; session saved for later specs | ⚠️ Last recorded run failed (see `reports/test-results/auth-login-...-should-login-successfully-chromium`) — investigate whether this is an app/selector issue before re-trusting the suite |
| TC-17 | Remember Me unchecked | Uncheck Remember Me, log in with valid credentials | Login still succeeds | ➖ |

---

## Module: Auth — Logout
**File:** `tests/auth/logout.spec.js`
**Preconditions:** Reuses the session saved by `login.spec.js` (`.auth/session.json`).

| Test ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| TC-01 `@smoke` | Logout flow | Open profile menu → Logout → confirm Yes | Redirects to `/login` | ⚠️ Last recorded run failed (see `reports/test-results/auth-login-...-able-to-logout-chromium`) — depends on TC-16 succeeding first since it reuses that session |

---

## Module: Auth — Settings & Employee Management
**File:** `tests/auth/employee-flow.spec.js`
**Preconditions:** Authenticated session from global setup; navigates Settings → Employee.

| Test ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| TC-00a | Open Settings | Click Settings icon | Settings page opens | ➖ |
| TC-00b | Open Employee section | Click "Employee" in Settings | Employee settings page loads | ➖ |
| TC-01 | Departments tab | Click "Departments" tab | Tab content loads | ➖ |
| TC-02 | Add Department | Fill title + code, Save | Department saved | ➖ |
| TC-03 | Job Title tab | Click "Job Title" tab | Tab content loads | ➖ |
| TC-04 | Add Job Title | Fill title, select department, Save | Job title saved | ⚠️ Last recorded run failed (see `reports/test-results/auth-employee-flow-...Title-save-successfully-chromium`) — flagged as a selector/application issue to verify, not rewritten |
| TC-05 | Security Roles tab | Click "Security Roles" tab | Tab content loads | ➖ |
| TC-06 | Add Security Role | Fill title, check "Select All" permissions, Save | Role saved | ⚠️ Last recorded run failed (see `reports/test-results/auth-employee-flow-...roles-save-successfully-chromium`) — flagged as a selector/application issue to verify, not rewritten |
| TC-07 | Manage Employee tab | Click "Manage Employee" tab | Tab content loads | ➖ |
| TC-08 | Add Employee | Fill employee details, assign roles via picklist, Save | Employee saved | ➖ |

---

## Module: Members
**File:** `tests/members/members.spec.js` · **Page Object:** `pages/MembersPage.js`
**Preconditions:** Authenticated session; fixture navigates to the Members list first.

> ⚠️ This module was previously broken by a fixture import bug (`base.fixture.js`
> pointed `membersPage` at the wrong file). That has been fixed as part of this
> upgrade — re-run the suite to get real pass/fail data for this module.

| Test ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| TC-01 `@smoke` | Members page loads | Land on Members page | Table/list is visible | ➖ |
| TC-02 | Add new member | Fill member form with unique data, submit | No error page shown | ➖ |
| TC-03 | Search member | Type "Test" in search box | Search input remains visible/usable | ➖ |
| TC-04 | Edit member | Click Edit on first member row | Edit form appears | ➖ (skips if no members exist) |
| TC-05 | Cancel delete | Click Delete then Cancel on first member | Member count unchanged | ➖ (skips if no members exist) |

---

## Module: Plans
**File:** `tests/plans/plans.spec.js` · **Page Object:** `pages/PlansPage.js`

| Test ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| TC-01 `@smoke` | Plans page loads | Land on Plans page | Table/list is visible | ➖ |
| TC-02 | Add new plan | Fill plan form, submit | Plan count unchanged or increased | ➖ |
| TC-03 | Edit plan | Click Edit on first plan row | Edit form appears | ➖ (skips if no plans exist) |
| TC-04 | Add plan — empty fields | Open Add Plan, submit without filling | Form stays open (validation blocks submit) | ➖ |

---

## Module: Attendance
**File:** `tests/attendance/attendance.spec.js` · **Page Object:** `pages/AttendancePage.js`

| Test ID | Scenario | Steps | Expected Result | Status |
|---|---|---|---|---|
| TC-01 `@smoke` | Attendance page loads | Land on Attendance page | Table/list is visible | ➖ |
| TC-02 | Attendance list visible | Read attendance row count | Count ≥ 0 | ➖ |
| TC-03 | Search member | Type "Test" in search box | Search input remains visible | ➖ (skips if search UI absent) |

---

## Coverage Summary

| Module | Automated Test Cases |
|---|---|
| Auth — Login/Forgot Password | 17 |
| Auth — Logout | 1 |
| Auth — Settings & Employee | 10 |
| Members | 5 |
| Plans | 4 |
| Attendance | 3 |
| **Total** | **40** |

## Framework Issue vs Application Issue vs Selector Issue

Per the project's testing philosophy, failures are triaged into three buckets:

- **Framework issue** — something in fixtures/config/sync broke the run
  itself (e.g. the `MembersPage` import bug fixed in this upgrade).
- **Application issue** — the app under test behaved unexpectedly (e.g. a
  save didn't persist, a redirect didn't happen).
- **Selector/test issue** — the locator no longer matches current markup.

The two `⚠️` items above (TC-04/TC-06 in `employee-flow.spec.js`, and the
login/logout pair) were failing in the last recorded local run **before**
this upgrade. They were deliberately **not rewritten** to force a pass —
per the instructions, that would hide a real signal. Re-run them and
triage using the categories above.
