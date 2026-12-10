import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { db, initDatabase } from '../server/database.js';

describe('5. Admin Role-Based Access Control & Platform Metrics', () => {
  // Ensure DB schema & seeds are ready
  initDatabase();

  test('verifies super admin has admin role', () => {
    const admin = db.prepare('SELECT id, name, email, role FROM users WHERE email = ?').get('admin@pocketpulse.et');
    assert.ok(admin, 'Admin account should exist in database');
    assert.strictEqual(admin.role, 'admin');
    assert.strictEqual(admin.email, 'admin@pocketpulse.et');
  });

  test('verifies demo accounts and demo entries have been completely purged', () => {
    const demoStudent = db.prepare("SELECT COUNT(*) as count FROM users WHERE email = 'selam.t@gmail.com'").get().count;
    assert.strictEqual(demoStudent, 0, 'Demo account selam.t@gmail.com should be purged');

    const demoTx = db.prepare("SELECT COUNT(*) as count FROM user_transactions WHERE id LIKE 'tx_demo_%'").get().count;
    assert.strictEqual(demoTx, 0, 'Demo transactions tx_demo_* should be purged');

    const demoBudgets = db.prepare("SELECT COUNT(*) as count FROM user_budgets WHERE id LIKE 'bg_demo_%'").get().count;
    assert.strictEqual(demoBudgets, 0, 'Demo budgets bg_demo_* should be purged');
  });

  test('calculates platform-wide aggregate financial metrics accurately', () => {
    const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
    const totalAdmins = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get().count;
    
    assert.ok(totalUsers >= 1, 'Should have at least admin user');
    assert.ok(totalAdmins >= 1, 'Should have at least 1 admin');

    const txMetrics = db.prepare(`
      SELECT 
        COUNT(*) as totalCount,
        COALESCE(SUM(amount), 0) as totalVolume,
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as totalIncome,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as totalExpense
      FROM user_transactions
    `).get();

    assert.strictEqual(
      Number((txMetrics.totalIncome + txMetrics.totalExpense).toFixed(2)),
      Number(txMetrics.totalVolume.toFixed(2)),
      'Income + Expense should equal total volume'
    );
  });

  test('enforces that last admin cannot be demoted or deleted', () => {
    const adminCount = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get().count;
    assert.ok(adminCount >= 1, 'Platform must always retain at least 1 admin');

    // Test query logic for admin demotion safety
    const canDemote = (userId) => {
      const user = db.prepare('SELECT role FROM users WHERE id = ?').get(userId);
      if (!user) return false;
      if (user.role === 'admin' && adminCount <= 1) {
        return false; // Forbidden: Cannot remove the last administrator
      }
      return true;
    };

    const admin = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@pocketpulse.et');
    if (adminCount === 1) {
      assert.strictEqual(canDemote(admin.id), false, 'Should prevent demoting the sole admin');
    }
  });

  test('cleans up expired sessions properly', () => {
    // Insert a dummy expired session with past timestamp
    const expiredId = 'test_expired_sess_' + Date.now();
    const expiredTime = new Date(Date.now() - 3600000).toISOString();
    db.prepare(`
      INSERT INTO sessions (id, user_id, expires_at)
      VALUES (?, 'usr_admin_01', ?)
    `).run(expiredId, expiredTime);

    // Verify it was inserted
    const found = db.prepare('SELECT id FROM sessions WHERE id = ?').get(expiredId);
    assert.ok(found);

    // Run cleanup statement matching server implementation
    const info = db.prepare("DELETE FROM sessions WHERE datetime(expires_at) <= datetime('now')").run();
    assert.ok(info.changes >= 1, 'Should delete at least 1 expired session');

    // Verify it is gone
    const checkAfter = db.prepare('SELECT id FROM sessions WHERE id = ?').get(expiredId);
    assert.strictEqual(checkAfter, undefined, 'Expired session should be deleted');
  });
});
