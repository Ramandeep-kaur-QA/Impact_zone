// ============================================================
// testData.js — Central place for all test data
// Update member/plan data here as per your app's requirements
// ============================================================
require('dotenv').config();

function requireEnv(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required environment variable: ${name}`);
  return v;
}

const testData = {
  // ── Credentials ──────────────────────────────────────────
  admin: {
    email: requireEnv('ADMIN_EMAIL'),
    password: requireEnv('ADMIN_PASSWORD'),
  },

  invalidCredentials: {
    email: 'wrong@email.com',
    password: 'WrongPass@123',
  },

  // ── Member Data ──────────────────────────────────────────
  newMember: {
    firstName: 'Test',
    lastName: 'Member',
    email: `testmember_${Date.now()}@gmail.com`, // Unique each run
    phone: '9876543210',
    gender: 'Male',
    dob: '01/01/1995',
    address: '123 Test Street, Test City',
  },

  // ── Plan Data ────────────────────────────────────────────
  newPlan: {
    name: `Test Plan ${Date.now()}`,
    duration: '1', // months
    price: '1500',
    description: 'Automation test plan',
  },

  // ── Payment Data ─────────────────────────────────────────
  payment: {
    amount: '1500',
    mode: 'Cash',
    remarks: 'Automation test payment',
  },

  // ── Attendance Data ──────────────────────────────────────
  attendance: {
    date: new Date().toLocaleDateString('en-IN'), // Today's date
  },
};

module.exports = { testData };
