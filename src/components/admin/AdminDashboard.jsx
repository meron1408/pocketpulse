import React, { useState, useEffect, useCallback } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency } from '../../utils/finance';
import { getCategoryById } from '../../constants/categories';
import {
  ShieldAlert,
  Users,
  CreditCard,
  Activity,
  Database,
  Search,
  Trash2,
  KeyRound,
  ShieldCheck,
  UserCheck,
  UserX,
  RotateCcw,
  ArrowLeft,
  Clock,
  AlertTriangle,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Lock,
  X,
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export default function AdminDashboard() {
  const {
    currentUser,
    currency,
    lang,
    t,
    setCurrentView,
    showToast,
    openAuthModal,
  } = useFinance();

  // Active Tab: 'overview' | 'users' | 'analytics' | 'sessions'
  const [activeTab, setActiveTab] = useState('overview');

  // Overview Data
  const [overview, setOverview] = useState(null);
  

  // Users Data
  const [users, setUsers] = useState([]);
  const [isUsersLoading, setIsUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');

  // Sessions Data
  const [sessions, setSessions] = useState([]);
  const [isSessionsLoading, setIsSessionsLoading] = useState(false);

  // Modals
  const [deletingUser, setDeletingUser] = useState(null);
  const [resettingUser, setResettingUser] = useState(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch Overview Data
  const fetchOverview = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/overview`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setOverview(data);
      } else if (res.status === 403) {
        console.warn('Admin access denied');
      }
    } catch (err) {
      console.error('Fetch admin overview failed:', err);
    } finally {
    }
  }, []);

  // Fetch Users List
  const fetchUsers = useCallback(async () => {
    setIsUsersLoading(true);
    try {
      const query = new URLSearchParams({
        search: userSearch,
        role: userRoleFilter,
      });
      const res = await fetch(`/api/admin/users?${query.toString()}`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error('Fetch users failed:', err);
    } finally {
      setIsUsersLoading(false);
    }
  }, [userSearch, userRoleFilter]);

  // Fetch Sessions List
  const fetchSessions = useCallback(async () => {
    setIsSessionsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/sessions`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setSessions(data);
      }
    } catch (err) {
      console.error('Fetch sessions failed:', err);
    } finally {
      setIsSessionsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser && currentUser.role === 'admin') {
      fetchOverview();
    }
  }, [currentUser, fetchOverview]);

  useEffect(() => {
    if (currentUser && currentUser.role === 'admin') {
      if (activeTab === 'users') fetchUsers();
      if (activeTab === 'sessions') fetchSessions();
    }
  }, [currentUser, activeTab, fetchUsers, fetchSessions]);

  // Handle Role Change
  const handleToggleRole = async (user) => {
    const nextRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      const res = await fetch(`/api/admin/users/${user.id}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ role: nextRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update role');

      showToast(t.roleUpdatedSuccess, `${user.name} ➔ ${nextRole}`);
      fetchUsers();
      fetchOverview();
    } catch (err) {
      showToast(err.message, '', 'error');
    }
  };

  // Handle User Deletion
  const handleConfirmDelete = async () => {
    if (!deletingUser) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${deletingUser.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete user');

      showToast(t.userDeletedSuccess, deletingUser.name);
      setDeletingUser(null);
      fetchUsers();
      fetchOverview();
    } catch (err) {
      showToast(err.message, '', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Password Reset
  const handleConfirmPasswordReset = async (e) => {
    e.preventDefault();
    if (!resettingUser || newPasswordInput.length < 8) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${resettingUser.id}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ newPassword: newPasswordInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reset password');

      showToast(data.message || 'Password reset successfully', resettingUser.name);
      setResettingUser(null);
      setNewPasswordInput('');
    } catch (err) {
      showToast(err.message, '', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Revoke Session
  const handleRevokeSession = async (sessionId) => {
    try {
      const res = await fetch(`/api/admin/sessions/${sessionId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to revoke session');
      }
      showToast('Session revoked', '', 'info');
      fetchSessions();
      fetchOverview();
    } catch (err) {
      showToast(err.message, '', 'error');
    }
  };

  // Handle Cleanup Expired Sessions
  const handleCleanupSessions = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/maintenance/cleanup-sessions`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      showToast(data.message || 'Cleanup complete', '', 'success');
      fetchSessions();
      fetchOverview();
    } catch (err) {
      showToast(err.message, '', 'error');
    }
  };

  // 1. Unauthorized State Check
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="glass-card tech-border-glow rounded-3xl p-8 sm:p-12 space-y-5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200 shadow-xs">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#0b1d45]">
            {t.adminAccessRequiredTitle}
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            {t.adminAccessRequiredDesc}
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setCurrentView('finance')}
              className="w-full sm:w-auto px-5 py-2.5 text-xs font-bold text-[#0b1d45] hover:bg-blue-950/5 glass-pill rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.backToFinance}</span>
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="w-full sm:w-auto px-5 py-2.5 text-xs font-bold text-white bg-[#0b1d45] hover:bg-[#143273] rounded-xl shadow-sm border border-[#0b1d45] transition-colors flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{t.signIn}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const metrics = overview?.metrics || {
    totalUsers: 0,
    totalAdmins: 0,
    totalRegularUsers: 0,
    totalTransactions: 0,
    totalVolume: 0,
    totalInflow: 0,
    totalOutflow: 0,
    totalBudgets: 0,
    activeSessions: 0,
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Admin Header Bar */}
      <div className="glass-banner rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-amber-200 text-xs font-bold backdrop-blur-xs">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{t.adminBadge}</span>
            </span>
            <span className="text-xs font-tech text-blue-100">• {currentUser.name} ({currentUser.email})</span>
          </div>
          <h2 id="admin-dashboard-heading" className="text-xl sm:text-2xl font-black tracking-tight text-white">
            {t.adminDashboard}
          </h2>
          <p className="text-xs text-blue-100/85">{t.adminSubtitle}</p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 relative z-10">
          <button
            type="button"
            onClick={fetchOverview}
            className="p-2.5 text-white glass-pill-navy rounded-xl transition-all"
            title="Refresh Data"
            aria-label="Refresh Data"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            id="admin-return-finance-btn"
            type="button"
            onClick={() => setCurrentView('finance')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#0b1d45] bg-white hover:bg-blue-50 rounded-xl shadow-md transition-all active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.backToFinance}</span>
          </button>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="glass-card p-1.5 rounded-2xl flex items-center gap-1.5 overflow-x-auto">
        <button
          id="admin-tab-overview"
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap border ${
            activeTab === 'overview'
              ? 'bg-[#0b1d45] text-white border-[#0b1d45] shadow-sm'
              : 'border-transparent text-slate-600 hover:text-[#0b1d45] hover:bg-blue-950/5'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>{t.tabOverview}</span>
        </button>
        <button
          id="admin-tab-users"
          type="button"
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap border ${
            activeTab === 'users'
              ? 'bg-[#0b1d45] text-white border-[#0b1d45] shadow-sm'
              : 'border-transparent text-slate-600 hover:text-[#0b1d45] hover:bg-blue-950/5'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>{t.tabUsers}</span>
          {metrics.totalUsers > 0 && (
            <span className={`px-2 py-0.5 text-[10px] font-tech rounded-full font-bold ${
              activeTab === 'users' ? 'bg-white/20 text-white' : 'bg-blue-950/10 text-[#1e3a8a] border border-blue-900/15'
            }`}>
              {metrics.totalUsers}
            </span>
          )}
        </button>
        <button
          id="admin-tab-analytics"
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap border ${
            activeTab === 'analytics'
              ? 'bg-[#0b1d45] text-white border-[#0b1d45] shadow-sm'
              : 'border-transparent text-slate-600 hover:text-[#0b1d45] hover:bg-blue-950/5'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>{t.tabAnalytics}</span>
        </button>
        <button
          id="admin-tab-sessions"
          type="button"
          onClick={() => setActiveTab('sessions')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap border ${
            activeTab === 'sessions'
              ? 'bg-[#0b1d45] text-white border-[#0b1d45] shadow-sm'
              : 'border-transparent text-slate-600 hover:text-[#0b1d45] hover:bg-blue-950/5'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>{t.tabSessions}</span>
          {metrics.activeSessions > 0 && (
            <span className={`px-2 py-0.5 text-[10px] font-tech rounded-full font-bold ${
              activeTab === 'sessions' ? 'bg-white/20 text-white' : 'bg-blue-950/10 text-[#1e3a8a] border border-blue-900/15'
            }`}>
              {metrics.activeSessions}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Top 5 KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* 1. Total Registered Users */}
            <div className="glass-card-interactive tech-border-glow rounded-3xl p-5 space-y-2">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em]">{t.totalRegisteredUsers}</span>
                <div className="w-8 h-8 rounded-xl bg-blue-950/5 border border-blue-900/15 text-[#0b1d45] flex items-center justify-center shadow-xs">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold font-tech text-[#0b1d45]">{metrics.totalUsers}</p>
              <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
                <span className="text-amber-700 font-semibold font-tech">{metrics.totalAdmins} {t.roleAdmin}</span>
                <span>•</span>
                <span className="font-tech">{metrics.totalRegularUsers} {t.roleUser}</span>
              </div>
            </div>

            {/* 2. Total System Transactions */}
            <div className="glass-card-interactive tech-border-glow rounded-3xl p-5 space-y-2">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em]">{t.totalSystemTransactions}</span>
                <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 text-[#1e3a8a] flex items-center justify-center shadow-xs">
                  <CreditCard className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold font-tech text-[#0b1d45]">{metrics.totalTransactions}</p>
              <p className="text-[11px] text-slate-500 font-tech font-medium">{metrics.totalBudgets} custom category budgets</p>
            </div>

            {/* 3. Total Transaction Volume */}
            <div className="glass-card-interactive tech-border-glow rounded-3xl p-5 space-y-2">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em]">{t.totalTransactionVolume}</span>
                <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shadow-xs">
                  <Activity className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl font-bold font-tech text-[#0b1d45] truncate">
                {formatCurrency(metrics.totalVolume, currency, lang)}
              </p>
              <p className="text-[11px] text-emerald-700 font-semibold">Logged across users</p>
            </div>

            {/* 4. Active Sessions */}
            <div className="glass-card-interactive tech-border-glow rounded-3xl p-5 space-y-2">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em]">{t.activeSessionsCount}</span>
                <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shadow-xs">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold font-tech text-[#0b1d45]">{metrics.activeSessions}</p>
              <p className="text-[11px] text-slate-500 font-medium">Authenticated sessions</p>
            </div>

            {/* 5. Database Health */}
            <div className="glass-card-interactive tech-border-glow rounded-3xl p-5 space-y-2">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em]">{t.systemHealth}</span>
                <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-200 text-[#1e3a8a] flex items-center justify-center shadow-xs">
                  <Database className="w-4 h-4" />
                </div>
              </div>
              <p className="text-sm font-bold text-emerald-700 flex items-center gap-1.5 pt-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>SQLite Active</span>
              </p>
              <p className="text-[11px] font-tech text-slate-500 font-medium">Node {overview?.systemHealth?.nodeVersion || 'v24'}</p>
            </div>
          </div>

          {/* Cash Inflow vs Outflow Overview Banner */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass-card-interactive rounded-3xl p-6 border-emerald-200 bg-emerald-50/70 backdrop-blur-md flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-[0.12em]">{t.systemInflow}</span>
                <p className="text-2xl font-bold font-tech text-[#0b1d45] mt-1">
                  {formatCurrency(metrics.totalInflow, currency, lang)}
                </p>
                <p className="text-xs text-emerald-800/80 font-medium mt-0.5">All tracked incomes</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 border border-emerald-200 text-emerald-700 flex items-center justify-center shadow-xs">
                <ArrowDownRight className="w-6 h-6" />
              </div>
            </div>

            <div className="glass-card-interactive rounded-3xl p-6 border-rose-200 bg-rose-50/70 backdrop-blur-md flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-rose-700 uppercase tracking-[0.12em]">{t.systemOutflow}</span>
                <p className="text-2xl font-bold font-tech text-[#0b1d45] mt-1">
                  {formatCurrency(metrics.totalOutflow, currency, lang)}
                </p>
                <p className="text-xs text-rose-800/80 font-medium mt-0.5">All tracked expenses</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-rose-100 border border-rose-200 text-rose-700 flex items-center justify-center shadow-xs">
                <ArrowUpRight className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Recent System Activity Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Registered Users */}
            <div className="glass-card tech-border-glow rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0b1d45] flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#1e3a8a]" />
                  <span>{t.recentUsersList}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('users')}
                  className="text-xs font-bold text-[#1e3a8a] hover:text-blue-700"
                >
                  View all →
                </button>
              </div>

              {overview?.recentUsers?.length > 0 ? (
                <div className="divide-y divide-blue-900/10">
                  {overview.recentUsers.map((u) => (
                    <div key={u.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-bold text-[#0b1d45] truncate">{u.name}</p>
                        <p className="text-slate-500 truncate">{u.email}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`inline-block px-2.5 py-0.5 text-[10px] font-bold rounded-lg border ${
                          u.role === 'admin'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-blue-950/5 text-[#0b1d45] border-blue-900/15'
                        }`}>
                          {u.role}
                        </span>
                        <p className="text-[10px] font-tech text-slate-500 mt-0.5">{u.created_at?.slice(0, 10)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-4 text-center">No users found</p>
              )}
            </div>

            {/* Recent System Transactions */}
            <div className="glass-card tech-border-glow rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0b1d45] flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-600" />
                  <span>{t.recentTransactionsList}</span>
                </h3>
              </div>

              {overview?.recentTransactions?.length > 0 ? (
                <div className="divide-y divide-blue-900/10">
                  {overview.recentTransactions.map((tx) => (
                    <div key={tx.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-bold text-[#0b1d45] truncate">{tx.title}</p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {tx.userName} • {tx.paymentMethod || 'Cash'}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`font-bold font-tech ${
                          tx.type === 'income' ? 'text-emerald-700' : 'text-[#0b1d45]'
                        }`}>
                          {tx.type === 'income' ? '+' : '-'}
                          {formatCurrency(tx.amount, currency, lang)}
                        </p>
                        <p className="text-[10px] font-tech text-slate-500">{tx.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-4 text-center">No transactions recorded yet</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: USERS MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="glass-card tech-border-glow rounded-3xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#0b1d45]">{t.usersManagement}</h3>
              <p className="text-xs text-slate-500">Manage account access, assign roles, and administer passwords</p>
            </div>

            {/* Search & Filters */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder={t.userSearchPlaceholder}
                  className="pl-8 pr-3 py-1.5 text-xs glass-input rounded-xl w-48 sm:w-60 text-[#0b1d45] placeholder-slate-400 focus:ring-1 focus:ring-[#1e3a8a] font-medium"
                />
              </div>

              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs glass-input rounded-xl text-[#0b1d45] font-medium cursor-pointer"
              >
                <option value="all">{t.filterAllRoles}</option>
                <option value="admin">{t.filterAdminsOnly}</option>
                <option value="user">{t.filterUsersOnly}</option>
              </select>
            </div>
          </div>

          {/* Users Table */}
          <div className="overflow-x-auto rounded-2xl border border-blue-900/15 bg-white/80">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-[#0b1d45] text-[11px] font-bold text-white uppercase border-b border-[#0b1d45]">
                <tr>
                  <th className="py-3 px-4">{t.thUser}</th>
                  <th className="py-3 px-4">{t.thRole}</th>
                  <th className="py-3 px-4">{t.thTxCount}</th>
                  <th className="py-3 px-4">{t.thTotalSpent}</th>
                  <th className="py-3 px-4">{t.thJoined}</th>
                  <th className="py-3 px-4 text-right">{t.thActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-900/10">
                {isUsersLoading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      Loading users...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      {t.noUsersFoundMatching}
                    </td>
                  </tr>
                ) : (
                  users.map((u) => {
                    const isSelf = currentUser.id === u.id;
                    return (
                      <tr key={u.id} className="hover:bg-blue-950/[0.04] transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-[#0b1d45] text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-xs">
                              {u.name?.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-[#0b1d45] truncate">
                                {u.name} {isSelf && <span className="text-[10px] text-[#1e3a8a] font-bold">(You)</span>}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">{u.email}</p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-bold border ${
                            u.role === 'admin'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-blue-950/5 text-[#0b1d45] border-blue-900/15'
                          }`}>
                            {u.role === 'admin' ? <ShieldCheck className="w-3 h-3" /> : <UserCheck className="w-3 h-3" />}
                            <span>{u.role === 'admin' ? t.roleAdmin : t.roleUser}</span>
                          </span>
                        </td>

                        <td className="py-3 px-4 font-tech font-semibold text-slate-700">
                          {u.transactionCount} txs
                        </td>

                        <td className="py-3 px-4 font-tech font-bold text-[#0b1d45]">
                          {formatCurrency(u.totalExpense, currency, lang)}
                        </td>

                        <td className="py-3 px-4 text-slate-500 font-tech whitespace-nowrap font-medium">
                          {u.created_at?.slice(0, 10)}
                        </td>

                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            {/* Toggle Role Button */}
                            {!isSelf && (
                              <button
                                type="button"
                                onClick={() => handleToggleRole(u)}
                                className="p-1.5 text-slate-600 hover:text-[#1e3a8a] glass-pill rounded-lg transition-all"
                                title={u.role === 'admin' ? t.demoteToUser : t.promoteToAdmin}
                                aria-label={u.role === 'admin' ? t.demoteToUser : t.promoteToAdmin}
                              >
                                {u.role === 'admin' ? <UserX className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                              </button>
                            )}

                            {/* Reset Password Button */}
                            <button
                              type="button"
                              onClick={() => {
                                setResettingUser(u);
                                setNewPasswordInput('');
                              }}
                              className="p-1.5 text-slate-600 hover:text-amber-700 glass-pill rounded-lg transition-all"
                              title={t.resetPassword}
                              aria-label={t.resetPassword}
                            >
                              <KeyRound className="w-4 h-4" />
                            </button>

                            {/* Delete User Button */}
                            {!isSelf && (
                              <button
                                type="button"
                                onClick={() => setDeletingUser(u)}
                                className="p-1.5 text-slate-600 hover:text-rose-700 glass-pill rounded-lg transition-all"
                                title={t.deleteUser}
                                aria-label={t.deleteUser}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CATEGORY & PAYMENT ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category Spending Breakdown */}
          <div className="glass-card tech-border-glow rounded-3xl p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#0b1d45]">{t.categorySpendingOverview}</h3>
              <p className="text-xs text-slate-500">Aggregate expense volume logged across categories</p>
            </div>

            {overview?.categoryStats?.length > 0 ? (
              <div className="space-y-3">
                {overview.categoryStats.map((item) => {
                  const cat = getCategoryById(item.categoryId, lang);
                  const totalExpenseAll = metrics.totalOutflow || 1;
                  const pct = Math.min(100, (item.totalAmount / totalExpenseAll) * 100);

                  return (
                    <div key={item.categoryId} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#0b1d45] flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: cat.color }}
                          ></span>
                          <span>{cat.label}</span>
                        </span>
                        <span className="font-bold font-tech text-[#0b1d45]">
                          {formatCurrency(item.totalAmount, currency, lang)} <span className="text-[#1e3a8a]">({pct.toFixed(1)}%)</span>
                        </span>
                      </div>
                      <div className="w-full bg-blue-950/10 border border-blue-900/10 h-2 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: cat.color,
                          }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">No expense category data recorded yet</p>
            )}
          </div>

          {/* Payment Methods Distribution */}
          <div className="glass-card tech-border-glow rounded-3xl p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#0b1d45]">{t.paymentMethodsDistribution}</h3>
              <p className="text-xs text-slate-500">Usage of Telebirr, CBE Birr, and other payment channels</p>
            </div>

            {overview?.paymentMethods?.length > 0 ? (
              <div className="space-y-3">
                {overview.paymentMethods.map((pm, idx) => (
                  <div key={idx} className="glass-card-interactive rounded-2xl p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-[#0b1d45]">{pm.method}</p>
                      <p className="text-[11px] font-tech text-slate-500">{pm.txCount} transactions</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold font-tech text-[#1e3a8a]">
                        {formatCurrency(pm.totalAmount, currency, lang)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">No payment method data recorded</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: SESSIONS & SECURITY */}
      {activeTab === 'sessions' && (
        <div className="glass-card tech-border-glow rounded-3xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#0b1d45]">{t.activeSessionsHeading}</h3>
              <p className="text-xs text-slate-500">Inspect active authenticated user sessions and revoke expired tokens</p>
            </div>

            <button
              type="button"
              onClick={handleCleanupSessions}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl border border-rose-200 transition-all active:scale-95"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
              <span>{t.cleanupExpiredSessions}</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-blue-900/15 bg-white/80">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-[#0b1d45] text-[11px] font-bold text-white uppercase border-b border-[#0b1d45]">
                <tr>
                  <th className="py-3 px-4">{t.thUser}</th>
                  <th className="py-3 px-4">{t.sessionId}</th>
                  <th className="py-3 px-4">{t.thJoined}</th>
                  <th className="py-3 px-4">{t.expiresAt}</th>
                  <th className="py-3 px-4 text-right">{t.thActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-900/10">
                {isSessionsLoading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">Loading sessions...</td>
                  </tr>
                ) : sessions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">No active sessions found</td>
                  </tr>
                ) : (
                  sessions.map((s) => (
                    <tr key={s.id} className="hover:bg-blue-950/[0.04] transition-colors">
                      <td className="py-3 px-4">
                        <p className="font-bold text-[#0b1d45]">{s.userName}</p>
                        <p className="text-[11px] text-slate-500">{s.userEmail}</p>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-[#1e3a8a]">
                        {s.id?.slice(0, 16)}...
                      </td>
                      <td className="py-3 px-4 font-tech text-slate-600">{s.createdAt?.slice(0, 16).replace('T', ' ')}</td>
                      <td className="py-3 px-4 font-tech text-slate-600">{s.expiresAt?.slice(0, 16).replace('T', ' ')}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleRevokeSession(s.id)}
                          className="px-3 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-50 hover:border-rose-200 glass-pill rounded-lg transition-all"
                        >
                          {t.revokeSession}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: DELETE USER CONFIRMATION */}
      {deletingUser && (
        <div className="fixed inset-0 z-50 glass-modal-backdrop flex items-center justify-center p-4 animate-fade-in">
          <div className="glass-modal tech-border-glow rounded-3xl max-w-sm w-full p-6 sm:p-7 relative space-y-4 animate-scale-in">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-[#0b1d45]">{t.confirmDeleteUserTitle}</h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {t.confirmDeleteUserDesc}
              </p>
              <p className="text-xs font-bold text-[#0b1d45] mt-2 bg-blue-950/5 p-2.5 rounded-xl border border-blue-900/15">
                {deletingUser.name} ({deletingUser.email})
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-[#0b1d45] glass-pill rounded-xl transition-all"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50 rounded-xl shadow-sm border border-rose-600 active:scale-95 transition-all"
              >
                {actionLoading ? 'Deleting...' : t.deleteUser}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADMIN PASSWORD RESET */}
      {resettingUser && (
        <div className="fixed inset-0 z-50 glass-modal-backdrop flex items-center justify-center p-4 animate-fade-in">
          <div className="glass-modal tech-border-glow rounded-3xl max-w-sm w-full p-6 sm:p-7 relative space-y-4 animate-scale-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-[#0b1d45] text-white rounded-xl">
                  <KeyRound className="w-4 h-4" />
                </div>
                <h4 className="text-base font-bold text-[#0b1d45]">{t.resetPasswordTitle}</h4>
              </div>
              <button
                type="button"
                onClick={() => setResettingUser(null)}
                className="p-1.5 text-slate-500 hover:text-[#0b1d45] glass-pill rounded-lg transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {t.resetPasswordDesc}
              </p>
              <p className="text-xs font-bold text-[#1e3a8a] mt-1">
                {resettingUser.name} ({resettingUser.email})
              </p>
            </div>

            <form onSubmit={handleConfirmPasswordReset} className="space-y-3">
              <input
                type="password"
                required
                minLength={8}
                value={newPasswordInput}
                onChange={(e) => setNewPasswordInput(e.target.value)}
                placeholder="Enter new password (min 8 chars)"
                className="w-full px-3 py-2 text-xs glass-input rounded-xl text-[#0b1d45] focus:ring-2 focus:ring-[#1e3a8a] font-medium"
              />

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setResettingUser(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-[#0b1d45] glass-pill rounded-xl transition-all"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={actionLoading || newPasswordInput.length < 8}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#0b1d45] hover:bg-[#143273] disabled:opacity-50 rounded-xl shadow-sm border border-[#0b1d45] active:scale-95 transition-all"
                >
                  {actionLoading ? 'Saving...' : t.saveNewPassword}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
