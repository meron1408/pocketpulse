import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  roundDecimal,
  formatCurrency,
  shiftMonthKey,
  validateBackupData,
} from '../src/utils/finance.js';
import { db, initDatabase, hashPassword, verifyPassword } from '../server/database.js';

describe('1. Currency Calculations & Rounding', () => {
  test('avoids floating point arithmetic errors', () => {
    // In raw JS: 0.1 + 0.2 === 0.30000000000000004
    const rawSum = 0.1 + 0.2;
    assert.notStrictEqual(rawSum, 0.3);

    // Using roundDecimal:
    const safeSum = roundDecimal(0.1 + 0.2);
    assert.strictEqual(safeSum, 0.3);
  });

  test('formats Ethiopian Birr (ETB) in Amharic correctly', () => {
    const formatted = formatCurrency(4500.5, 'ETB', 'am');
    assert.strictEqual(formatted, '4,500.50 ብር');
  });

  test('formats Ethiopian Birr (ETB) in English correctly', () => {
    const formatted = formatCurrency(4500.5, 'ETB', 'en');
    assert.strictEqual(formatted, 'Br 4,500.50');
  });

  test('handles negative balances cleanly', () => {
    const amNeg = formatCurrency(-350.25, 'ETB', 'am');
    assert.strictEqual(amNeg, '-350.25 ብር');

    const enNeg = formatCurrency(-350.25, 'ETB', 'en');
    assert.strictEqual(enNeg, '-Br 350.25');
  });
});

describe('2. Date Boundaries & Month Shifts', () => {
  test('shifts months across year boundaries safely', () => {
    const shifted = shiftMonthKey('2026-01', -1);
    assert.strictEqual(shifted, '2025-12');

    const forward = shiftMonthKey('2026-12', 1);
    assert.strictEqual(forward, '2027-01');
  });

  test('handles February in leap and non-leap years without date overflow', () => {
    // 2024 was leap year (Feb 29)
    const afterFeb2024 = shiftMonthKey('2024-02', 1);
    assert.strictEqual(afterFeb2024, '2024-03');

    // 2026 is non-leap year (Feb 28)
    const afterFeb2026 = shiftMonthKey('2026-02', 1);
    assert.strictEqual(afterFeb2026, '2026-03');
  });
});

describe('3. Versioned JSON Backup Validation', () => {
  test('validates a correct Version 2 backup payload', () => {
    const validPayload = {
      appName: 'PocketPulse',
      schemaVersion: 2,
      exportDate: '2026-11-07T12:00:00Z',
      currency: 'ETB',
      language: 'am',
      budgets: [
        { categoryId: 'housing', amount: 4500 },
        { categoryId: 'groceries', amount: 3500 },
      ],
      transactions: [
        {
          id: 'tx-1',
          title: 'የቤት ኪራይ (Rent)',
          type: 'expense',
          amount: 4500.0,
          categoryId: 'housing',
          date: '2026-11-01',
          paymentMethod: 'ቴሌብር',
          notes: 'November rent',
        },
      ],
    };

    const res = validateBackupData(validPayload);
    assert.strictEqual(res.isValid, true);
    assert.strictEqual(res.data.transactions.length, 1);
    assert.strictEqual(res.data.currency, 'ETB');
  });

  test('rejects corrupted payload missing transactions array', () => {
    const invalidPayload = {
      appName: 'PocketPulse',
      schemaVersion: 2,
      budgets: [],
      transactions: 'not-an-array',
    };

    const res = validateBackupData(invalidPayload);
    assert.strictEqual(res.isValid, false);
    assert.ok(res.error.includes('ግብይቶች') || res.error.includes('Transactions'));
  });

  test('rejects transaction with negative or non-numeric amount', () => {
    const invalidTxPayload = {
      appName: 'PocketPulse',
      schemaVersion: 2,
      budgets: [],
      transactions: [
        {
          id: 'tx-bad',
          title: 'Bad Amount',
          type: 'expense',
          amount: -500, // Invalid negative amount
          categoryId: 'housing',
          date: '2026-11-01',
        },
      ],
    };

    const res = validateBackupData(invalidTxPayload);
    assert.strictEqual(res.isValid, false);
  });
});

describe('4. Secure Authentication & Account Data Isolation', () => {
  initDatabase();

  test('hashes and verifies passwords securely using scrypt', () => {
    const password = 'SuperSecretPassword2026!';
    const { hash, salt } = hashPassword(password);

    assert.ok(hash && hash.length === 128);
    assert.ok(salt && salt.length === 32);

    assert.strictEqual(verifyPassword(password, hash, salt), true);
    assert.strictEqual(verifyPassword('WrongPassword123!', hash, salt), false);
  });

  test('enforces strict data isolation between two distinct user accounts', () => {
    const userAId = `usr_test_a_${Date.now()}`;
    const userBId = `usr_test_b_${Date.now()}`;

    // Register User A and User B
    const passA = hashPassword('PassUserA123!');
    const passB = hashPassword('PassUserB123!');

    db.prepare('INSERT INTO users (id, name, email, password_hash, salt) VALUES (?, ?, ?, ?, ?)').run(
      userAId,
      'Abebe A',
      `abebe_${Date.now()}@example.com`,
      passA.hash,
      passA.salt
    );

    db.prepare('INSERT INTO users (id, name, email, password_hash, salt) VALUES (?, ?, ?, ?, ?)').run(
      userBId,
      'Chala B',
      `chala_${Date.now()}@example.com`,
      passB.hash,
      passB.salt
    );

    // Insert private transaction for User A only
    const txAId = `tx_private_a_${Date.now()}`;
    db.prepare(`
      INSERT INTO user_transactions (id, user_id, title, type, amount, category_id, date, payment_method, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      txAId,
      userAId,
      'User A Private Salary',
      'income',
      25000.0,
      'salary',
      '2026-11-01',
      'CBE',
      'Confidential salary'
    );

    // Query transactions for User A: MUST return 1 record
    const userARecords = db
      .prepare('SELECT id, title, amount FROM user_transactions WHERE user_id = ?')
      .all(userAId);
    assert.strictEqual(userARecords.length, 1);
    assert.strictEqual(userARecords[0].title, 'User A Private Salary');

    // Query transactions for User B: MUST return 0 records! User B cannot see User A's data!
    const userBRecords = db
      .prepare('SELECT id, title, amount FROM user_transactions WHERE user_id = ?')
      .all(userBId);
    assert.strictEqual(userBRecords.length, 0);

    // Cleanup test users
    db.prepare('DELETE FROM users WHERE id IN (?, ?)').run(userAId, userBId);
  });
});
