import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { getInitialTransactions, getInitialBudgets } from '../data/initialData';
import { getCurrentMonthKey, shiftMonthKey, roundDecimal, validateBackupData } from '../utils/finance';
import { TRANSLATIONS } from '../data/translations';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';
const FinanceContext = createContext(null);

const STORAGE_KEYS = {
  LANG: 'pocketpulse_lang_v2',
  CURRENCY: 'pocketpulse_currency_v2',
  DEMO_TRANSACTIONS: 'pocketpulse_demo_tx_v2',
  DEMO_BUDGETS: 'pocketpulse_demo_budgets_v2',
  SHOW_GUIDANCE: 'pocketpulse_show_guidance_v2',
};

export function FinanceProvider({ children }) {
  // --- 1. Language State (Default: Amharic 'am') ---
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.LANG) || 'am';
    } catch {
      return 'am';
    }
  });

  const t = useMemo(() => TRANSLATIONS[lang] || TRANSLATIONS.am, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.LANG, lang);
      document.documentElement.lang = lang;
    } catch (e) {
      console.warn('Language persistence error:', e);
    }
  }, [lang]);

  // --- 2. Currency State (Default: ETB) ---
  const [currency, setCurrency] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.CURRENCY) || 'ETB';
    } catch {
      return 'ETB';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENCY, currency);
    } catch (e) {
      console.warn('Currency persistence error:', e);
    }
  }, [currency]);

  // --- 3. Authentication & User State ---
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // --- 4. Financial Records State (Starts clean with 0 demo entries) ---
  const [demoTransactions, setDemoTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DEMO_TRANSACTIONS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Purge any legacy sample/demo entries starting with 'et-tx-' or 'tx_demo'
          const cleaned = parsed.filter(
            (t) => !t.id?.startsWith('et-tx-') && !t.id?.startsWith('tx_demo')
          );
          if (cleaned.length !== parsed.length) {
            localStorage.setItem(STORAGE_KEYS.DEMO_TRANSACTIONS, JSON.stringify(cleaned));
          }
          return cleaned;
        }
      }
    } catch (e) {
      console.warn('Failed parsing local transactions:', e);
    }
    return getInitialTransactions();
  });

  const [demoBudgets, setDemoBudgets] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DEMO_BUDGETS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter((b) => !b.id?.startsWith('bg_demo'));
          if (cleaned.length !== parsed.length) {
            localStorage.setItem(STORAGE_KEYS.DEMO_BUDGETS, JSON.stringify(cleaned));
          }
          return cleaned;
        }
      }
    } catch (e) {
      console.warn('Failed parsing local budgets:', e);
    }
    return getInitialBudgets();
  });

  // Signed-in user records from server
  const [serverTransactions, setServerTransactions] = useState([]);
  const [serverBudgets, setServerBudgets] = useState([]);

  // Active records: server when signed in, demo when in demo mode
  const transactions = currentUser ? serverTransactions : demoTransactions;
  const budgets = currentUser ? serverBudgets : demoBudgets;
  const isDemoMode = !currentUser;

  // Save demo transactions to LocalStorage
  useEffect(() => {
    if (isDemoMode) {
      try {
        localStorage.setItem(STORAGE_KEYS.DEMO_TRANSACTIONS, JSON.stringify(demoTransactions));
      } catch (e) {
        console.error('Failed saving demo transactions:', e);
      }
    }
  }, [demoTransactions, isDemoMode]);

  // Save demo budgets to LocalStorage
  useEffect(() => {
    if (isDemoMode) {
      try {
        localStorage.setItem(STORAGE_KEYS.DEMO_BUDGETS, JSON.stringify(demoBudgets));
      } catch (e) {
        console.error('Failed saving demo budgets:', e);
      }
    }
  }, [demoBudgets, isDemoMode]);

  // --- 5. Optional Budget Guidance Toggle ---
  const [showBudgetGuidance, setShowBudgetGuidance] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SHOW_GUIDANCE);
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });

  const toggleBudgetGuidance = useCallback(() => {
    setShowBudgetGuidance((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEYS.SHOW_GUIDANCE, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // --- 6. Active Month for Dashboard (YYYY-MM or 'all') ---
  const [activeMonth, setActiveMonth] = useState(getCurrentMonthKey());

  // --- 7. Search & Filter State ---
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all'); // 'all', 'expense', 'income'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateRangeFilter, setDateRangeFilter] = useState('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [sortBy, setSortBy] = useState('date_desc');
  const [currentView, setCurrentView] = useState('finance'); // 'finance' | 'admin'

  // --- 8. Modal & Toast States ---
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [deletingTransaction, setDeletingTransaction] = useState(null);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [editingBudgetCategory, setEditingBudgetCategory] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login', 'register', 'forgot', 'reset'
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Toast Dispatcher
  const showToast = useCallback((title, message = '', type = 'success') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Fetch Server Data when User signs in
  const fetchUserData = useCallback(async () => {
    try {
      const [txRes, bgRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/transactions`, {credentials: 'include' }),
        fetch(`${API_BASE_URL}/api/budgets`, { credentials: 'include' }),
      ]);

      if (txRes.ok && bgRes.ok) {
        const txData = await txRes.json();
        const bgData = await bgRes.json();
        setServerTransactions(txData);
        setServerBudgets(bgData.length > 0 ? bgData : getInitialBudgets());
      }
    } catch (err) {
      console.warn('Failed fetching server user data:', err.message);
    }
  }, []);

  // Check initial session status on mount
  useEffect(() => {
    let isMounted = true;
    async function checkAuth() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/me`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setCurrentUser(data.user || null);
            if (data.user) {
              fetchUserData();
            }
          }
        }
      } catch {
        // Backend not running or demo mode
      } finally {
        if (isMounted) setIsAuthLoading(false);
      }
    }

    checkAuth();
    return () => {
      isMounted = false;
    };
  }, [fetchUserData]);

  // --- Auth Handlers ---
  const login = useCallback(
    async (email, password) => {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      setCurrentUser(data.user);
      setIsAuthModalOpen(false);
      showToast(t.toastSignedIn, `${data.user.name} (${data.user.email})`);
      fetchUserData();
      return data.user;
    },
    [t, showToast, fetchUserData]
  );

  const register = useCallback(
    async (name, email, password) => {
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      setCurrentUser(data.user);
      setIsAuthModalOpen(false);
      showToast(t.toastSignedIn, `${data.user.name} (${data.user.email})`);
      fetchUserData();
      return data.user;
    },
    [t, showToast, fetchUserData]
  );

  const logout = useCallback(async () => {
    try {
      await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // ignore
    }

    setCurrentUser(null);
    setCurrentView('finance');
    setServerTransactions([]);
    setServerBudgets([]);
    showToast(t.toastSignedOut, t.demoModeActive, 'info');
  }, [t, showToast]);

  const requestPasswordReset = useCallback(async (email) => {
    const res = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email }),
    });
    return res.json();
  }, []);

  const confirmPasswordReset = useCallback(async (token, newPassword) => {
    const res = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ token, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Password reset failed');
    }
    return data;
  }, []);

  // --- Transactions In Active Month ---
  const monthTransactions = useMemo(() => {
    if (activeMonth === 'all') return transactions;
    return transactions.filter((t) => t.date && t.date.startsWith(activeMonth));
  }, [transactions, activeMonth]);

  // --- Monthly Aggregations & Floating Point-Safe Metrics ---
  const monthlySummary = useMemo(() => {
    let rawIncome = 0;
    let rawExpense = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    monthTransactions.forEach((t) => {
      const amt = roundDecimal(t.amount);
      if (t.type === 'income') {
        rawIncome += amt;
        incomeCount++;
      } else {
        rawExpense += amt;
        expenseCount++;
      }
    });

    const totalIncome = roundDecimal(rawIncome);
    const totalExpense = roundDecimal(rawExpense);
    const netBalance = roundDecimal(totalIncome - totalExpense);
    const savingsRate = totalIncome > 0 ? roundDecimal((netBalance / totalIncome) * 100) : 0;

    const totalBudget = roundDecimal(budgets.reduce((acc, b) => acc + (Number(b.amount) || 0), 0));
    const budgetRemaining = roundDecimal(totalBudget - totalExpense);
    const budgetPercentUsed = totalBudget > 0 ? (totalExpense / totalBudget) * 100 : 0;

    return {
      totalIncome,
      totalExpense,
      incomeCount,
      expenseCount,
      netBalance,
      savingsRate,
      totalBudget,
      budgetRemaining,
      budgetPercentUsed,
    };
  }, [monthTransactions, budgets]);

  // --- Category Spending and Income Breakdowns ---
  const categorySpendingMap = useMemo(() => {
    const map = {};
    monthTransactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const amt = roundDecimal(t.amount);
        map[t.categoryId] = roundDecimal((map[t.categoryId] || 0) + amt);
      });
    return map;
  }, [monthTransactions]);

  const categoryIncomeMap = useMemo(() => {
    const map = {};
    monthTransactions
      .filter((t) => t.type === 'income')
      .forEach((t) => {
        const amt = roundDecimal(t.amount);
        map[t.categoryId] = roundDecimal((map[t.categoryId] || 0) + amt);
      });
    return map;
  }, [monthTransactions]);

  // --- Filtered and Sorted Transactions List ---
  const filteredTransactions = useMemo(() => {
    const now = new Date();
    const currentMonthPrefix = getCurrentMonthKey();
    const lastMonthPrefix = shiftMonthKey(currentMonthPrefix, -1);

    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(now.getDate() - 30);
    const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split('T')[0];

    return transactions
      .filter((t) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesTitle = t.title?.toLowerCase().includes(q);
          const matchesNotes = t.notes?.toLowerCase().includes(q);
          const matchesPay = t.paymentMethod?.toLowerCase().includes(q);
          const matchesCat = t.categoryId?.toLowerCase().includes(q);
          if (!matchesTitle && !matchesNotes && !matchesPay && !matchesCat) return false;
        }

        if (typeFilter !== 'all' && t.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && t.categoryId !== categoryFilter) return false;

        if (dateRangeFilter === 'this_month') {
          if (!t.date?.startsWith(currentMonthPrefix)) return false;
        } else if (dateRangeFilter === 'last_month') {
          if (!t.date?.startsWith(lastMonthPrefix)) return false;
        } else if (dateRangeFilter === 'last_30_days') {
          if (t.date < thirtyDaysAgoStr) return false;
        } else if (dateRangeFilter === 'custom') {
          if (customStartDate && t.date < customStartDate) return false;
          if (customEndDate && t.date > customEndDate) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'date_desc') return new Date(b.date) - new Date(a.date);
        if (sortBy === 'date_asc') return new Date(a.date) - new Date(b.date);
        if (sortBy === 'amount_desc') return Number(b.amount) - Number(a.amount);
        if (sortBy === 'amount_asc') return Number(a.amount) - Number(b.amount);
        return 0;
      });
  }, [
    transactions,
    searchQuery,
    typeFilter,
    categoryFilter,
    dateRangeFilter,
    customStartDate,
    customEndDate,
    sortBy,
  ]);

  // --- Handlers ---
  const addTransaction = useCallback(
    async (txData) => {
      const roundedAmount = roundDecimal(txData.amount);

      if (currentUser) {
        try {
          const res = await fetch(`${API_BASE_URL}/api/transactions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ ...txData, amount: roundedAmount }),
          });
          if (res.ok) {
            const created = await res.json();
            setServerTransactions((prev) => [created, ...prev]);
          }
        } catch (err) {
          console.error('Server add transaction failed:', err);
        }
      } else {
        const newTx = {
          ...txData,
          id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          amount: roundedAmount,
        };
        setDemoTransactions((prev) => [newTx, ...prev]);
      }

      if (txData.type === 'income' && roundedAmount >= 10000) {
        try {
          confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
        } catch {
          // ignore
        }
      }

      showToast(t.toastTxAdded, `"${txData.title}"`);
    },
    [currentUser, showToast, t]
  );

  const updateTransaction = useCallback(
    async (id, updatedData) => {
      const roundedAmount = roundDecimal(updatedData.amount);

      if (currentUser) {
        try {
          const res = await fetch(`/api/transactions/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ ...updatedData, amount: roundedAmount }),
          });
          if (res.ok) {
            const updated = await res.json();
            setServerTransactions((prev) => prev.map((t) => (t.id === id ? updated : t)));
          }
        } catch (err) {
          console.error('Server update transaction failed:', err);
        }
      } else {
        setDemoTransactions((prev) =>
          prev.map((t) => (t.id === id ? { ...t, ...updatedData, amount: roundedAmount } : t))
        );
      }

      showToast(t.toastTxUpdated, `"${updatedData.title}"`);
    },
    [currentUser, showToast, t]
  );

  const deleteTransaction = useCallback(
    async (id) => {
      const target = transactions.find((t) => t.id === id);

      if (currentUser) {
        try {
          await fetch(`/api/transactions/${id}`, {
            method: 'DELETE',
            credentials: 'include',
          });
          setServerTransactions((prev) => prev.filter((t) => t.id !== id));
        } catch (err) {
          console.error('Server delete transaction failed:', err);
        }
      } else {
        setDemoTransactions((prev) => prev.filter((t) => t.id !== id));
      }

      showToast(t.toastTxDeleted, target ? `"${target.title}"` : '', 'info');
    },
    [currentUser, transactions, showToast, t]
  );

  const setCategoryBudget = useCallback(
    async (categoryId, amount) => {
      const numAmount = Math.max(0, roundDecimal(amount));

      let updatedBudgets = [];
      const existing = budgets.find((b) => b.categoryId === categoryId);
      if (existing) {
        updatedBudgets = budgets.map((b) => (b.categoryId === categoryId ? { ...b, amount: numAmount } : b));
      } else {
        updatedBudgets = [...budgets, { categoryId, amount: numAmount }];
      }

      if (currentUser) {
        try {
          await fetch(`${API_BASE_URL}/api/budgets`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ budgets: updatedBudgets }),
          });
          setServerBudgets(updatedBudgets);
        } catch (err) {
          console.error('Server save budget failed:', err);
        }
      } else {
        setDemoBudgets(updatedBudgets);
      }

      showToast(t.toastBudgetSaved, `${numAmount} ${currency}`);
    },
    [currentUser, budgets, currency, showToast, t]
  );

  const deleteCategoryBudget = useCallback(
    async (categoryId) => {
      const updatedBudgets = budgets.filter((b) => b.categoryId !== categoryId);

      if (currentUser) {
        try {
          await fetch(`${API_BASE_URL}/api/budgets`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ budgets: updatedBudgets }),
          });
          setServerBudgets(updatedBudgets);
        } catch (err) {
          console.error('Server delete budget failed:', err);
        }
      } else {
        setDemoBudgets(updatedBudgets);
      }

      showToast(t.toastBudgetDeleted, '', 'info');
    },
    [currentUser, budgets, showToast, t]
  );

  // Restore Ethiopian sample data
  const resetToSampleData = useCallback(() => {
    const sampleTx = getInitialTransactions();
    const sampleBudgets = getInitialBudgets();

    if (currentUser) {
      // In signed-in mode, replaces user data with sample
      fetch(`${API_BASE_URL}/api/budgets`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ budgets: sampleBudgets }),
      });
      setServerBudgets(sampleBudgets);
    } else {
      setDemoTransactions(sampleTx);
      setDemoBudgets(sampleBudgets);
    }

    setActiveMonth(getCurrentMonthKey());
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setDateRangeFilter('all');
    showToast(t.toastDataReset);
  }, [currentUser, showToast, t]);

  // Clear all transactions
  const clearAllTransactions = useCallback(async () => {
    if (currentUser) {
      try {
        await fetch(`${API_BASE_URL}/api/user/data`, {
          method: 'DELETE',
          credentials: 'include',
        });
        setServerTransactions([]);
        setServerBudgets([]);
      } catch (err) {
        console.error('Clear server user data error:', err);
      }
    } else {
      setDemoTransactions([]);
    }

    showToast('ሁሉም መረጃዎች ተሰርዘዋል (Records cleared)', '', 'info');
  }, [currentUser, showToast]);

  // Import validated backup JSON
  const importValidatedBackup = useCallback(
    async (parsedJson) => {
      const validation = validateBackupData(parsedJson);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }

      const { data } = validation;

      if (currentUser) {
        try {
          // Clear and sync server records
          await fetch(`${API_BASE_URL}/api/user/data`, { method: 'DELETE', credentials: 'include' });
          await fetch(`${API_BASE_URL}/api/budgets`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ budgets: data.budgets }),
          });

          // Post transactions in batch or sequence
          for (const tx of data.transactions) {
            await fetch(`${API_BASE_URL}/api/transactions`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify(tx),
            });
          }

          await fetchUserData();
        } catch (err) {
          console.error('Server backup sync error:', err);
        }
      } else {
        setDemoTransactions(data.transactions);
        setDemoBudgets(data.budgets);
      }

      if (data.currency) {
        setCurrency(data.currency);
      }

      showToast(t.backupSuccessMsg, `${data.transactions.length} items`);
    },
    [currentUser, fetchUserData, setCurrency, showToast, t]
  );

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setDateRangeFilter('all');
    setCustomStartDate('');
    setCustomEndDate('');
    setSortBy('date_desc');
  }, []);

  const openAddModal = useCallback(() => {
    setEditingTransaction(null);
    setIsAddEditOpen(true);
  }, []);

  const openEditModal = useCallback((tx) => {
    setEditingTransaction(tx);
    setIsAddEditOpen(true);
  }, []);

  const openDeleteConfirm = useCallback((tx) => {
    setDeletingTransaction(tx);
    setIsDeleteConfirmOpen(true);
  }, []);

  const openBudgetModal = useCallback((categoryId = null) => {
    setEditingBudgetCategory(categoryId);
    setIsBudgetModalOpen(true);
  }, []);

  const openAuthModal = useCallback((mode = 'login') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  }, []);

  const value = {
    // Localization
    lang,
    setLang,
    t,
    currency,
    setCurrency,
    // Auth & User
    currentUser,
    isAuthLoading,
    isDemoMode,
    login,
    register,
    logout,
    requestPasswordReset,
    confirmPasswordReset,
    isAuthModalOpen,
    setIsAuthModalOpen,
    authMode,
    setAuthMode,
    openAuthModal,
    // Data & Summary
    transactions,
    budgets,
    activeMonth,
    setActiveMonth,
    monthTransactions,
    monthlySummary,
    categorySpendingMap,
    categoryIncomeMap,
    showBudgetGuidance,
    toggleBudgetGuidance,
    // Filters & Sorting
    searchQuery,
    setSearchQuery,
    typeFilter,
    setTypeFilter,
    categoryFilter,
    setCategoryFilter,
    dateRangeFilter,
    setDateRangeFilter,
    customStartDate,
    setCustomStartDate,
    customEndDate,
    setCustomEndDate,
    sortBy,
    setSortBy,
    currentView,
    setCurrentView,
    filteredTransactions,
    resetFilters,
    // Handlers
    addTransaction,
    updateTransaction,
    deleteTransaction,
    setCategoryBudget,
    deleteCategoryBudget,
    resetToSampleData,
    clearAllTransactions,
    importValidatedBackup,
    // Modals
    isAddEditOpen,
    setIsAddEditOpen,
    editingTransaction,
    openAddModal,
    openEditModal,
    isDeleteConfirmOpen,
    setIsDeleteConfirmOpen,
    deletingTransaction,
    openDeleteConfirm,
    isBudgetModalOpen,
    setIsBudgetModalOpen,
    editingBudgetCategory,
    openBudgetModal,
    isBackupModalOpen,
    setIsBackupModalOpen,
    isDisclaimerOpen,
    setIsDisclaimerOpen,
    // Toasts
    toasts,
    showToast,
    removeToast,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
}
