import React, { useEffect } from 'react';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import Navbar from './components/layout/Navbar';
import MonthlySummaryCards from './components/dashboard/MonthlySummaryCards';
import CategoryBreakdownChart from './components/charts/CategoryBreakdownChart';
import CashFlowTrendChart from './components/charts/CashFlowTrendChart';
import BudgetSection from './components/budget/BudgetSection';
import TransactionList from './components/transactions/TransactionList';
import TransactionModal from './components/transactions/TransactionModal';
import DeleteConfirmModal from './components/transactions/DeleteConfirmModal';
import BudgetModal from './components/budget/BudgetModal';
import AdminDashboard from './components/admin/AdminDashboard';
import AuthModal from './components/common/AuthModal';
import BackupModal from './components/common/BackupModal';
import DemoDisclaimerModal from './components/common/DemoDisclaimerModal';
import ToastContainer from './components/common/ToastContainer';
import Footer from './components/layout/Footer';
import { Sparkles, UserCheck, HardDrive } from 'lucide-react';

function DashboardContent() {
  const {
    openAddModal,
    setIsBackupModalOpen,
    openAuthModal,
    currentUser,
    isDemoMode,
    currentView,
    lang,
    t,
  } = useFinance();

  // Keyboard shortcut: Press 'N' to open Add Transaction modal when not typing
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') {
        return;
      }
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        openAddModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openAddModal]);

  return (
    <div className="min-h-screen flex flex-col glass-canvas text-[#0b1d45] font-sans selection:bg-[#1e3a8a]/15 selection:text-[#0b1d45] relative overflow-x-hidden">
      {/* Subtle navy & ice-blue ambient refraction layers */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-48 -left-40 w-[500px] h-[500px] rounded-full bg-blue-900/10 blur-[120px]" />
        <div className="absolute top-1/4 -right-40 w-[480px] h-[480px] rounded-full bg-blue-700/10 blur-[120px]" />
        <div className="absolute -bottom-40 right-1/4 w-[460px] h-[460px] rounded-full bg-blue-950/10 blur-[120px]" />
      </div>

      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {currentView === 'admin' ? (
          <AdminDashboard />
        ) : (
          <>
            {/* Welcome & Context Banner (Navy Blue & White Frosted Glass) */}
            <div className="glass-banner text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-5 transition-all">
              {/* Subtle white glass reflection glows */}
              <div className="absolute -right-24 -top-24 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -left-16 -bottom-16 w-72 h-72 bg-blue-400/15 rounded-full blur-3xl pointer-events-none" />

              <div className="space-y-2.5 z-10 max-w-2xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-semibold backdrop-blur-md">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    <span>{t.editionTag}</span>
                  </span>
                  {isDemoMode ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-blue-100 text-xs font-semibold backdrop-blur-md">
                      <HardDrive className="w-3.5 h-3.5 text-white" />
                      <span>{lang === 'am' ? 'የግል መሣሪያ (ከመለያ ውጭ)' : 'Local Storage (Guest)'}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-semibold backdrop-blur-md">
                      <UserCheck className="w-3.5 h-3.5 text-blue-100" />
                      <span>{currentUser.name} ({t.realDataBadge})</span>
                    </span>
                  )}
                </div>

                <h2 className="text-xl sm:text-3xl font-black tracking-tight text-white">
                  {currentUser
                    ? lang === 'am'
                      ? `እንኳን ደህና መጡ፣ ${currentUser.name}!`
                      : `Welcome back, ${currentUser.name}!`
                    : lang === 'am'
                    ? 'የግል እና የቤተሰብ ወርሃዊ ፋይናንስዎን ይቆጣጠሩ'
                    : 'Take Complete Control of Your Personal & Household Finance'}
                </h2>
                <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed max-w-xl">
                  {lang === 'am'
                    ? 'የቤት ኪራይ፣ ሸመታ፣ መብራትና ውሃ፣ ትራንስፖርት፣ የስልክ ካርድ እና እቁብ ወጪዎችን በቀላሉ በብር (ETB) ይመዝግቡ እና ያቅዱ።'
                    : 'Track rent, groceries, utilities, transport, airtime, and Equb savings in Ethiopian Birr (ETB) with clear monthly analytics.'}
                </p>
              </div>

              <div className="flex items-center gap-3 z-10 shrink-0 self-start md:self-auto flex-wrap">
                {isDemoMode && (
                  <button
                    type="button"
                    onClick={() => openAuthModal('register')}
                    className="glass-pill-navy inline-flex items-center gap-1.5 px-4 py-2.5 text-white text-xs font-bold rounded-2xl transition-all hover:scale-102"
                  >
                    <UserCheck className="w-4 h-4 text-white" />
                    <span>{t.signUp}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsBackupModalOpen(true)}
                  className="glass-pill-navy inline-flex items-center gap-1.5 px-4 py-2.5 text-white text-xs font-semibold rounded-2xl transition-all hover:scale-102"
                >
                  <HardDrive className="w-4 h-4 text-blue-100" />
                  <span>{t.backup}</span>
                </button>

                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-blue-50 text-[#0b1d45] text-xs font-bold rounded-2xl shadow-lg border border-white transition-all hover:scale-102 active:scale-95"
                >
                  <Sparkles className="w-4 h-4 text-[#1e3a8a]" />
                  <span>{t.newTransaction}</span>
                </button>
              </div>
            </div>

            {/* 1. Monthly Financial Summary Cards */}
            <section aria-label={t.monthlySummaryHeading}>
              <MonthlySummaryCards />
            </section>

            {/* 2. Accessible Spending & Cash Flow Charts */}
            <section
              aria-label="Interactive Charts"
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              <CategoryBreakdownChart />
              <CashFlowTrendChart />
            </section>

            {/* 3. Monthly Category Budgets & Optional Guidance */}
            <section aria-label={t.categoryBudgets}>
              <BudgetSection />
            </section>

            {/* 4. Transactions History, Search, and Filtering */}
            <section aria-label={t.transactionsHistory}>
              <TransactionList />
            </section>
          </>
        )}
      </main>

      <Footer />

      {/* Global Modals & Overlays */}
      <TransactionModal />
      <DeleteConfirmModal />
      <BudgetModal />
      <AuthModal />
      <BackupModal />
      <DemoDisclaimerModal />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <FinanceProvider>
      <DashboardContent />
    </FinanceProvider>
  );
}
