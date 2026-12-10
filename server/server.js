import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import crypto from 'node:crypto';
import { db, initDatabase, hashPassword, verifyPassword } from './database.js';

const app = express();
const PORT = process.env.PORT || 5002;
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: 'Too many attempts. Please try again after 15 minutes.',
  },
});
const SESSION_SECRET = process.env.SESSION_SECRET;

if (!SESSION_SECRET) {
  throw new Error('SESSION_SECRET is required. Check your .env file.');
}

// Initialize SQLite database
initDatabase();

const allowedOrigins = [
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'https://localhost',
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser(SESSION_SECRET));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'PocketPulse Backend', time: new Date().toISOString() });
});

// --- Session & Auth Middleware ---
function authMiddleware(req, res, next) {
  const sessionId = req.cookies.pocketpulse_session;
  req.user = null;

  if (sessionId) {
    try {
      const session = db
        .prepare(
          `SELECT s.id as session_id, s.user_id, u.name, u.email, u.role 
           FROM sessions s 
           JOIN users u ON s.user_id = u.id 
           WHERE s.id = ? AND datetime(s.expires_at) > datetime('now')`
        )
        .get(sessionId);

      if (session) {
        req.user = {
          id: session.user_id,
          name: session.name,
          email: session.email,
          role: session.role || 'user',
        };
      }
    } catch (err) {
      console.warn('Session verification error:', err.message);
    }
  }

  next();
}

app.use(authMiddleware);

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      error: 'እባክዎ መጀመሪያ ይግቡ (Authentication required)',
    });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      error: 'እባክዎ መጀመሪያ ይግቡ (Authentication required)',
    });
  }
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      error: 'ይህን ገጽ ለማየት የአስተዳዳሪ ፈቃድ ያስፈልጋል (Admin privileges required)',
    });
  }
  next();
}

// --- Auth Endpoints ---

// Check Current Authentication Status
app.get('/api/auth/me', (req, res) => {
  res.json({ user: req.user });
});

// User Registration
  app.post('/api/auth/register', authLimiter, (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'እባክዎ ሙሉ ስምዎን ያስገቡ (Full name is required)' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!cleanEmail || !emailRegex.test(cleanEmail)) {
    return res.status(400).json({ error: 'ትክክለኛ የኢሜይል አድራሻ ያስገቡ (Valid email is required)' });
  }

  if (!password || password.length < 8) {
    return res
      .status(400)
      .json({ error: 'የይለፍ ቃል ቢያንስ 8 ፊደላት/ቁጥሮች መሆን አለበት (Password must be at least 8 characters)' });
  }

  try {
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) {
      return res.status(409).json({
        error: 'ይህ ኢሜይል ቀደም ሲል ተመዝግቧል (An account with this email already exists)',
      });
    }

    const userId = `usr_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const { hash, salt } = hashPassword(password);

    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, salt, role)
      VALUES (?, ?, ?, ?, ?, 'user')
    `).run(userId, name.trim(), cleanEmail, hash, salt);

    // Create session (valid for 30 days)
    const sessionId = `sess_${crypto.randomBytes(32).toString('hex')}`;
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    db.prepare(`
      INSERT INTO sessions (id, user_id, expires_at)
      VALUES (?, ?, ?)
    `).run(sessionId, userId, expiresAt);

    // Set secure httpOnly cookie
    res.cookie('pocketpulse_session', sessionId, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 30 * 24 * 60 * 60 * 1000,
  path: '/',
});

    const user = { id: userId, name: name.trim(), email: cleanEmail, role: 'user' };
    res.status(201).json({ user, message: 'ምዝገባው በተሳካ ሁኔታ ተጠናቋል (Account created successfully)' });
  } catch (err) {
    console.error('Registration failed:', err);
    res.status(500).json({ error: 'የምዝገባ ስህተት አጋጥሟል (Server error during registration)' });
  }
});

// User Login
  app.post('/api/auth/login', authLimiter, (req, res) => {
  const { email, password } = req.body;
  const cleanEmail = (email || '').trim().toLowerCase();

  if (!cleanEmail || !password) {
    return res.status(400).json({ error: 'ኢሜይል እና የይለፍ ቃል ያስገቡ (Email and password are required)' });
  }

  try {
    const user = db.prepare('SELECT id, name, email, role, password_hash, salt FROM users WHERE email = ?').get(cleanEmail);

    if (!user || !verifyPassword(password, user.password_hash, user.salt)) {
      // Generic message to prevent email enumeration
      return res.status(401).json({
        error: 'የተሳሳተ ኢሜይል ወይም የይለፍ ቃል ነው (Invalid email or password)',
      });
    }

    // Create new session
    const sessionId = `sess_${crypto.randomBytes(32).toString('hex')}`;
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    db.prepare(`
      INSERT INTO sessions (id, user_id, expires_at)
      VALUES (?, ?, ?)
    `).run(sessionId, user.id, expiresAt);

    res.cookie('pocketpulse_session', sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    res.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role || 'user' },
      message: 'እንኳን በደህና መጡ! (Signed in successfully)',
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'የመግባት ስህተት አጋጥሟል (Server error during login)' });
  }
});

// User Logout
app.post('/api/auth/logout', (req, res) => {
  const sessionId = req.cookies.pocketpulse_session;
  if (sessionId) {
    try {
      db.prepare('DELETE FROM sessions WHERE id = ?').run(sessionId);
    } catch {
      // ignore
    }
  }

  res.clearCookie('pocketpulse_session', { path: '/' });
  res.json({ success: true, message: 'በተሳካ ሁኔታ ወጥተዋል (Logged out successfully)' });
});

// Self-service password reset is disabled until email delivery is set up.
// Administrators can still reset user passwords from the Admin Dashboard.
function passwordResetDisabled(req, res) {
  res.status(503).json({
    error: 'የይለፍ ቃል መቀየር ለጊዜው አይሰራም፤ አስተዳዳሪውን ያነጋግሩ (Password reset is currently unavailable. Please contact the administrator.)',
  });
}

app.post('/api/auth/forgot-password', passwordResetDisabled);
app.post('/api/auth/reset-password', passwordResetDisabled);

// --- User Financial Data Endpoints (Strictly isolated by user_id) ---

// Get all transactions for signed-in user
app.get('/api/transactions', requireAuth, (req, res) => {
  try {
    const rows = db
      .prepare('SELECT id, title, type, amount, category_id as categoryId, date, payment_method as paymentMethod, notes FROM user_transactions WHERE user_id = ? ORDER BY date DESC, created_at DESC')
      .all(req.user.id);
    res.json(rows);
  } catch (err) {
    console.error('Fetch transactions error:', err);
    res.status(500).json({ error: 'መረጃዎችን ማምጣት አልተቻለም (Failed to fetch transactions)' });
  }
});

// Add new transaction
app.post('/api/transactions', requireAuth, (req, res) => {
  const { title, type, amount, categoryId, date, paymentMethod, notes } = req.body;

  if (!title || !amount || !date || !categoryId) {
    return res.status(400).json({ error: 'የጎደሉ መረጃዎች አሉ (Missing required transaction fields)' });
  }

  const id = `tx_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const numAmount = Math.round((Number(amount) + Number.EPSILON) * 100) / 100;

  try {
    db.prepare(`
      INSERT INTO user_transactions (id, user_id, title, type, amount, category_id, date, payment_method, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      req.user.id,
      title.trim(),
      type === 'income' ? 'income' : 'expense',
      numAmount,
      categoryId,
      date,
      paymentMethod || 'CBE Birr',
      (notes || '').trim()
    );

    const created = {
      id,
      title: title.trim(),
      type: type === 'income' ? 'income' : 'expense',
      amount: numAmount,
      categoryId,
      date,
      paymentMethod: paymentMethod || 'CBE Birr',
      notes: (notes || '').trim(),
    };
    res.status(201).json(created);
  } catch (err) {
    console.error('Insert transaction error:', err);
    res.status(500).json({ error: 'ግብይቱን ማስመዝገብ አልተቻለም (Failed to save transaction)' });
  }
});

// Update transaction
app.put('/api/transactions/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const { title, type, amount, categoryId, date, paymentMethod, notes } = req.body;

  const numAmount = Math.round((Number(amount) + Number.EPSILON) * 100) / 100;

  try {
    const result = db.prepare(`
      UPDATE user_transactions
      SET title = ?, type = ?, amount = ?, category_id = ?, date = ?, payment_method = ?, notes = ?
      WHERE id = ? AND user_id = ?
    `).run(
      title.trim(),
      type === 'income' ? 'income' : 'expense',
      numAmount,
      categoryId,
      date,
      paymentMethod,
      (notes || '').trim(),
      id,
      req.user.id
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'መረጃው አልተገኘም (Transaction not found)' });
    }

    res.json({
      id,
      title: title.trim(),
      type: type === 'income' ? 'income' : 'expense',
      amount: numAmount,
      categoryId,
      date,
      paymentMethod,
      notes: (notes || '').trim(),
    });
  } catch (err) {
    console.error('Update transaction error:', err);
    res.status(500).json({ error: 'ግብይቱን ማስተካከል አልተቻለም (Failed to update transaction)' });
  }
});

// Delete transaction
app.delete('/api/transactions/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  try {
    const result = db.prepare('DELETE FROM user_transactions WHERE id = ? AND user_id = ?').run(id, req.user.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'መረጃው አልተገኘም (Transaction not found)' });
    }
    res.json({ success: true });
  } catch (err) {
    console.error('Delete transaction error:', err);
    res.status(500).json({ error: 'ግብይቱን መሰረዝ አልተቻለም (Failed to delete transaction)' });
  }
});

// Get user budgets
app.get('/api/budgets', requireAuth, (req, res) => {
  try {
    const rows = db.prepare('SELECT category_id as categoryId, amount FROM user_budgets WHERE user_id = ?').all(req.user.id);
    res.json(rows);
  } catch (err) {
    console.error('Fetch budgets error:', err);
    res.status(500).json({ error: 'የበጀት መረጃዎችን ማምጣት አልተቻለም (Failed to fetch budgets)' });
  }
});

// Save or replace user budgets
app.put('/api/budgets', requireAuth, (req, res) => {
  const { budgets } = req.body;
  if (!Array.isArray(budgets)) {
    return res.status(400).json({ error: 'የበጀት ዝርዝር ልክ አይደለም (Invalid budgets array)' });
  }

  try {
    // Delete existing budgets for this user
    db.prepare('DELETE FROM user_budgets WHERE user_id = ?').run(req.user.id);

    // Insert updated budgets
    const insertStmt = db.prepare('INSERT INTO user_budgets (id, user_id, category_id, amount) VALUES (?, ?, ?, ?)');
    budgets.forEach((b) => {
      const numAmount = Math.max(0, Math.round((Number(b.amount) + Number.EPSILON) * 100) / 100);
      insertStmt.run(`bg_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`, req.user.id, b.categoryId, numAmount);
    });

    res.json({ success: true, budgets });
  } catch (err) {
    console.error('Save budgets error:', err);
    res.status(500).json({ error: 'በጀቱን ማስቀመጥ አልተቻለም (Failed to save budgets)' });
  }
});

// Clear all data for signed-in user
app.delete('/api/user/data', requireAuth, (req, res) => {
  try {
    db.prepare('DELETE FROM user_transactions WHERE user_id = ?').run(req.user.id);
    db.prepare('DELETE FROM user_budgets WHERE user_id = ?').run(req.user.id);
    res.json({ success: true, message: 'ሁሉም መረጃዎች በተሳካ ሁኔታ ተሰርዘዋል (All user records cleared)' });
  } catch (err) {
    console.error('Clear user data error:', err);
    res.status(500).json({ error: 'መረጃዎችን መሰረዝ አልተቻለም (Failed to clear data)' });
  }
});

// ==========================================
// --- ADMIN DASHBOARD API ENDPOINTS ---
// ==========================================

// 1. Platform & System Overview
app.get('/api/admin/overview', requireAdmin, (req, res) => {
  try {
    const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
    const totalAdmins = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get().count;
    const totalRegularUsers = totalUsers - totalAdmins;

    const txStats = db.prepare(`
      SELECT 
        COUNT(*) as totalCount,
        COALESCE(SUM(amount), 0) as totalVolume,
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as totalInflow,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as totalOutflow
      FROM user_transactions
    `).get();

    const totalBudgets = db.prepare('SELECT COUNT(*) as count FROM user_budgets').get().count;
    const activeSessions = db.prepare('SELECT COUNT(*) as count FROM sessions WHERE datetime(expires_at) > datetime(\'now\')').get().count;

    // Category Spending Breakdown across all users
    const categoryStats = db.prepare(`
      SELECT 
        category_id as categoryId,
        COUNT(*) as txCount,
        ROUND(SUM(amount), 2) as totalAmount
      FROM user_transactions
      WHERE type = 'expense'
      GROUP BY category_id
      ORDER BY totalAmount DESC
    `).all();

    // Payment Methods Breakdown (Telebirr, CBE Birr, Cash, etc.)
    const paymentMethods = db.prepare(`
      SELECT 
        COALESCE(payment_method, 'Unspecified') as method,
        COUNT(*) as txCount,
        ROUND(SUM(amount), 2) as totalAmount
      FROM user_transactions
      GROUP BY payment_method
      ORDER BY txCount DESC
    `).all();

    // Recent 6 Registered Users
    const recentUsers = db.prepare(`
      SELECT id, name, email, role, created_at
      FROM users
      ORDER BY created_at DESC
      LIMIT 6
    `).all();

    // Recent 6 Transactions across system (with user name)
    const recentTransactions = db.prepare(`
      SELECT t.id, t.title, t.type, t.amount, t.category_id as categoryId, t.payment_method as paymentMethod, t.date, t.created_at, u.name as userName, u.email as userEmail
      FROM user_transactions t
      JOIN users u ON t.user_id = u.id
      ORDER BY t.created_at DESC
      LIMIT 6
    `).all();

    // Database / System stats
    const systemHealth = {
      dbPath: 'server/adey.db',
      usersCount: totalUsers,
      transactionsCount: txStats.totalCount,
      budgetsCount: totalBudgets,
      sessionsCount: activeSessions,
      uptimeSeconds: Math.floor(process.uptime()),
      nodeVersion: process.version,
    };

    res.json({
      metrics: {
        totalUsers,
        totalAdmins,
        totalRegularUsers,
        totalTransactions: txStats.totalCount,
        totalVolume: Math.round(txStats.totalVolume * 100) / 100,
        totalInflow: Math.round(txStats.totalInflow * 100) / 100,
        totalOutflow: Math.round(txStats.totalOutflow * 100) / 100,
        totalBudgets,
        activeSessions,
      },
      categoryStats,
      paymentMethods,
      recentUsers,
      recentTransactions,
      systemHealth,
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    res.status(500).json({ error: 'የአስተዳዳሪ ማጠቃለያን ማምጣት አልተቻለም (Failed to fetch admin overview)' });
  }
});

// 2. User Management - List Users with Aggregated Stats & Filtering
app.get('/api/admin/users', requireAdmin, (req, res) => {
  const { search = '', role = 'all' } = req.query;

  try {
    let query = `
      SELECT 
        u.id, 
        u.name, 
        u.email, 
        u.role, 
        u.created_at,
        COUNT(DISTINCT t.id) as transactionCount,
        COALESCE(SUM(CASE WHEN t.type = 'expense' THEN t.amount ELSE 0 END), 0) as totalExpense,
        COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE 0 END), 0) as totalIncome,
        COUNT(DISTINCT b.id) as budgetCount
      FROM users u
      LEFT JOIN user_transactions t ON u.id = t.user_id
      LEFT JOIN user_budgets b ON u.id = b.user_id
    `;

    const whereClauses = [];
    const params = [];

    if (search.trim()) {
      whereClauses.push('(LOWER(u.name) LIKE ? OR LOWER(u.email) LIKE ?)');
      const term = `%${search.trim().toLowerCase()}%`;
      params.push(term, term);
    }

    if (role !== 'all') {
      whereClauses.push('u.role = ?');
      params.push(role);
    }

    if (whereClauses.length > 0) {
      query += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    query += ` GROUP BY u.id ORDER BY u.created_at DESC`;

    const users = db.prepare(query).all(...params);
    res.json(users);
  } catch (err) {
    console.error('Admin users error:', err);
    res.status(500).json({ error: 'የተጠቃሚዎችን ዝርዝር ማምጣት አልተቻለም (Failed to fetch users)' });
  }
});

// 3. Update User Role (Promote / Demote)
app.patch('/api/admin/users/:id/role', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!['admin', 'user'].includes(role)) {
    return res.status(400).json({ error: 'ትክክለኛ ያልሆነ ሚና ነው (Invalid role: must be admin or user)' });
  }

  // Prevent demoting self
  if (req.user.id === id && role !== 'admin') {
    return res.status(400).json({ error: 'የራስዎን የአስተዳዳሪ ሚና መቀነስ አይችሉም (You cannot demote your own admin account)' });
  }

  try {
    const user = db.prepare('SELECT id, name, role FROM users WHERE id = ?').get(id);
    if (!user) {
      return res.status(404).json({ error: 'ተጠቃሚው አልተገኘም (User not found)' });
    }

    // Check if demoting the last admin
    if (user.role === 'admin' && role === 'user') {
      const adminCount = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get().count;
      if (adminCount <= 1) {
        return res.status(400).json({ error: 'ብቸኛውን ዋና አስተዳዳሪ ወደ ተራ ተጠቃሚ መቀየር አይቻልም (Cannot demote the last remaining admin)' });
      }
    }

    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
    res.json({ success: true, message: `የተጠቃሚው ሚና ወደ ${role} ተቀይሯል (Role updated to ${role})` });
  } catch (err) {
    console.error('Update role error:', err);
    res.status(500).json({ error: 'የተጠቃሚውን ሚና መቀየር አልተቻለም (Failed to update role)' });
  }
});

// 4. Delete User Account
app.delete('/api/admin/users/:id', requireAdmin, (req, res) => {
  const { id } = req.params;

  // Cannot delete oneself
  if (req.user.id === id) {
    return res.status(400).json({ error: 'የራስዎን መለያ እዚህ መሰረዝ አይችሉም (You cannot delete your own account)' });
  }

  try {
    const user = db.prepare('SELECT id, name, role FROM users WHERE id = ?').get(id);
    if (!user) {
      return res.status(404).json({ error: 'ተጠቃሚው አልተገኘም (User not found)' });
    }

    if (user.role === 'admin') {
      const adminCount = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get().count;
      if (adminCount <= 1) {
        return res.status(400).json({ error: 'ብቸኛውን አስተዳዳሪ መሰረዝ አይቻልም (Cannot delete the only remaining admin)' });
      }
    }

    // Delete user and associated records
    db.prepare('DELETE FROM user_transactions WHERE user_id = ?').run(id);
    db.prepare('DELETE FROM user_budgets WHERE user_id = ?').run(id);
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id);
    db.prepare('DELETE FROM password_resets WHERE user_id = ?').run(id);
    db.prepare('DELETE FROM users WHERE id = ?').run(id);

    res.json({ success: true, message: 'ተጠቃሚው እና መረጃዎቹ በሙሉ ተሰርዘዋል (User and associated records deleted)' });
  } catch (err) {
    console.error('Delete user error:', err);
    res.status(500).json({ error: 'ተጠቃሚውን መሰረዝ አልተቻለም (Failed to delete user)' });
  }
});

// 5. Admin Password Reset for User
app.post('/api/admin/users/:id/reset-password', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { newPassword } = req.body;

  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ error: 'አዲሱ የይለፍ ቃል ቢያንስ 8 ፊደላት መሆን አለበት (Password must be at least 8 characters)' });
  }

  try {
    const user = db.prepare('SELECT id FROM users WHERE id = ?').get(id);
    if (!user) {
      return res.status(404).json({ error: 'ተጠቃሚው አልተገኘም (User not found)' });
    }

    const { hash, salt } = hashPassword(newPassword);
    db.prepare('UPDATE users SET password_hash = ?, salt = ? WHERE id = ?').run(hash, salt, id);

    // Invalidate sessions for this user so they must log in with new credentials
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id);

    res.json({ success: true, message: 'የይለፍ ቃሉ በተሳካ ሁኔታ ተቀይሯል (Password reset successfully)' });
  } catch (err) {
    console.error('Admin reset password error:', err);
    res.status(500).json({ error: 'የይለፍ ቃል መቀየር አልተቻለም (Failed to reset password)' });
  }
});

// 6. Active Sessions Inspector
app.get('/api/admin/sessions', requireAdmin, (req, res) => {
  try {
    const sessions = db.prepare(`
      SELECT s.id, s.user_id as userId, u.name as userName, u.email as userEmail, u.role as userRole, s.created_at as createdAt, s.expires_at as expiresAt
      FROM sessions s
      JOIN users u ON s.user_id = u.id
      WHERE datetime(s.expires_at) > datetime('now')
      ORDER BY s.created_at DESC
    `).all();

    res.json(sessions);
  } catch (err) {
    console.error('Fetch sessions error:', err);
    res.status(500).json({ error: 'ክፍለ-ጊዜዎችን ማምጣት አልተቻለም (Failed to fetch sessions)' });
  }
});

// 7. Revoke Session
app.delete('/api/admin/sessions/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  try {
    db.prepare('DELETE FROM sessions WHERE id = ?').run(id);
    res.json({ success: true, message: 'ክፍለ-ጊዜው ተሰርዟል (Session revoked successfully)' });
  } catch (err) {
    console.error('Revoke session error:', err);
    res.status(500).json({ error: 'ክፍለ-ጊዜውን መሰረዝ አልተቻለም (Failed to revoke session)' });
  }
});

// 8. Maintenance: Cleanup Expired Sessions
app.post('/api/admin/maintenance/cleanup-sessions', requireAdmin, (req, res) => {
  try {
    const result = db.prepare('DELETE FROM sessions WHERE datetime(expires_at) <= datetime(\'now\')').run();
    res.json({ success: true, deletedCount: result.changes, message: `${result.changes} ያለቁ ክፍለ-ጊዜዎች ተጠርገዋል (Cleaned ${result.changes} expired sessions)` });
  } catch (err) {
    console.error('Cleanup sessions error:', err);
    res.status(500).json({ error: 'ክፍለ-ጊዜዎችን ማጽዳት አልተቻለም (Failed to cleanup sessions)' });
  }
});

// Start Express Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`PocketPulse Ethiopian Finance Server running securely on http://127.0.0.1:${PORT}`);
});
