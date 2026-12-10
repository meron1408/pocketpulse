import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { SUPPORTED_CURRENCIES } from '../../utils/finance';
import {
  Wallet,
  Plus,
  ShieldAlert,
  Languages,
  User,
  LogOut,
  LogIn,
  HardDrive,
  Info,
  Menu,
  X,
} from 'lucide-react';

export default function Navbar() {
  const {
    openAddModal,
    currency,
    setCurrency,
    lang,
    setLang,
    t,
    currentView,
    setCurrentView,
    currentUser,
    logout,
    openAuthModal,
    setIsBackupModalOpen,
    setIsDisclaimerOpen,
    isDemoMode,
  } = useFinance();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleLanguage = () => {
    setLang(lang === 'am' ? 'en' : 'am');
  };

  return (
    <header className="glass-nav sticky top-0 z-30 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo & Tagline */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white text-[#0b1d45] flex items-center justify-center shadow-lg border border-white/80 shrink-0">
              <Wallet className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold text-white tracking-tight truncate">
                  {t.appName}
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-white/15 text-white rounded-md border border-white/25 shrink-0">
                  {t.editionTag}
                </span>
                {isDemoMode ? (
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-white/10 text-blue-100 rounded-md border border-white/20 shrink-0">
                    {lang === 'am' ? 'ከመለያ ውጭ (Local)' : 'Guest (Local)'}
                  </span>
                ) : (
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-white text-[#0b1d45] rounded-md border border-white shrink-0">
                    {t.realDataBadge}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-blue-200 hidden md:block truncate">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          {/* Right Controls: Desktop */}
          <div className="hidden lg:flex items-center gap-2.5">
            {/* 1-Click Language Switcher */}
            <button
              type="button"
              onClick={toggleLanguage}
              className="glass-pill-navy inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white rounded-xl transition-all hover:scale-102"
              title={lang === 'am' ? 'Switch interface to English' : 'በይነገጹን ወደ አማርኛ ቀይር'}
              aria-label={lang === 'am' ? 'Switch to English' : 'Switch to Amharic'}
            >
              <Languages className="w-4 h-4 text-blue-200" />
              <span>{t.languageToggle}</span>
            </button>

            {/* Currency Selector (Formatting Only) */}
            <div className="relative">
              <label htmlFor="currency-select" className="sr-only">
                Currency
              </label>
              <select
                id="currency-select"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="glass-pill-navy text-xs font-semibold rounded-xl py-1.5 pl-2.5 pr-7 text-white cursor-pointer focus:ring-2 focus:ring-white/60 transition-all hover:scale-102"
                title={t.currencyDisplayNotice}
              >
                {SUPPORTED_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({lang === 'am' ? c.symbol : c.symbolEn})
                  </option>
                ))}
              </select>
            </div>

            {/* Backup & Restore */}
            <button
              type="button"
              onClick={() => setIsBackupModalOpen(true)}
              className="glass-pill-navy p-2 text-blue-100 hover:text-white rounded-xl transition-all hover:scale-105"
              title={t.backup}
              aria-label={t.backup}
            >
              <HardDrive className="w-4 h-4" />
            </button>

            {/* Storage Notice */}
            <button
              type="button"
              onClick={() => setIsDisclaimerOpen(true)}
              className="glass-pill-navy p-2 text-blue-100 hover:text-white rounded-xl transition-all hover:scale-105"
              title={t.demoNotice}
              aria-label={t.demoNotice}
            >
              <Info className="w-4 h-4" />
            </button>

            {/* Auth Button: Sign In or User Profile */}
            {currentUser ? (
              <div className="flex items-center gap-2 pl-2 border-l border-white/20">
                {/* Admin Portal Toggle (Admins only) */}
                {currentUser?.role === 'admin' && (
                  <button
                    id="admin-dashboard-toggle-btn"
                    type="button"
                    onClick={() => setCurrentView(currentView === 'admin' ? 'finance' : 'admin')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border backdrop-blur-md transition-all hover:scale-102 ${
                      currentView === 'admin'
                        ? 'bg-white text-[#0b1d45] border-white shadow-md'
                        : 'glass-pill-navy text-white hover:bg-white/20'
                    }`}
                    title={currentView === 'admin' ? t.backToFinance : t.adminDashboard}
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>{currentView === 'admin' ? t.backToFinance : t.adminDashboard}</span>
                  </button>
                )}

                <div
                  className="glass-pill-navy flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-white text-xs font-medium"
                  title={`${currentUser.name} (${currentUser.email})`}
                >
                  <User className="w-3.5 h-3.5 text-blue-200" />
                  <span className="max-w-[100px] truncate">{currentUser.name}</span>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="glass-pill-navy p-2 text-blue-100 hover:text-rose-200 hover:border-rose-300/40 rounded-xl transition-all hover:scale-105"
                  title={t.signOut}
                  aria-label={t.signOut}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                id="sign-in-btn"
                type="button"
                onClick={() => openAuthModal('login')}
                className="glass-pill-navy inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white rounded-xl transition-all hover:scale-102"
              >
                <LogIn className="w-3.5 h-3.5 text-blue-200" />
                <span>{t.signIn}</span>
              </button>
            )}

            {/* Primary Add CTA */}
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-blue-50 text-[#0b1d45] text-xs font-bold rounded-xl shadow-md border border-white transition-all hover:scale-102 active:scale-95 focus-visible:ring-2 focus-visible:ring-white"
            >
              <Plus className="w-4 h-4 text-[#1e3a8a]" />
              <span>{t.newTransaction}</span>
            </button>
          </div>

          {/* Right Controls: Mobile bar */}
          <div className="flex items-center gap-2 lg:hidden">
            {/* Quick Language Toggle on Mobile */}
            <button
              type="button"
              onClick={toggleLanguage}
              className="glass-pill-navy px-2.5 py-1 text-xs font-bold text-white rounded-lg"
              aria-label="Toggle language"
            >
              {lang === 'am' ? 'EN' : 'አማ'}
            </button>

            {/* Add Transaction Button on Mobile */}
            <button
              type="button"
              onClick={openAddModal}
              className="p-2 bg-white text-[#0b1d45] rounded-xl shadow-md"
              aria-label={t.newTransaction}
            >
              <Plus className="w-4 h-4" />
            </button>

            {/* Mobile Hamburger Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="glass-pill-navy p-2 text-blue-100 hover:text-white rounded-xl transition-colors"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden glass-modal mx-3 my-2 rounded-2xl px-4 py-4 space-y-3 animate-fade-in shadow-2xl">
          {/* User Status */}
          {currentUser ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 bg-blue-950/5 border border-blue-900/15 rounded-xl">
                <div>
                  <span className="text-[11px] text-slate-500">{t.signedInAs}</span>
                  <p className="text-xs font-bold text-[#0b1d45]">{currentUser.name}</p>
                  <p className="text-[11px] text-slate-600">{currentUser.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50 rounded-lg"
                >
                  {t.signOut}
                </button>
              </div>

              {currentUser?.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => {
                    setCurrentView(currentView === 'admin' ? 'finance' : 'admin');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2 px-3 text-xs font-bold text-white bg-[#0b1d45] hover:bg-[#143273] rounded-xl flex items-center justify-center gap-1.5"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-white" />
                  <span>{currentView === 'admin' ? t.backToFinance : t.adminDashboard}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  openAuthModal('login');
                  setMobileMenuOpen(false);
                }}
                className="flex-1 py-2 text-center text-xs font-bold text-[#0b1d45] glass-pill rounded-xl"
              >
                {t.signIn}
              </button>
              <button
                type="button"
                onClick={() => {
                  openAuthModal('register');
                  setMobileMenuOpen(false);
                }}
                className="flex-1 py-2 text-center text-xs font-bold text-white bg-[#0b1d45] hover:bg-[#143273] rounded-xl shadow-md"
              >
                {t.signUp}
              </button>
            </div>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setIsBackupModalOpen(true);
                setMobileMenuOpen(false);
              }}
              className="glass-pill p-2.5 rounded-xl text-[#0b1d45] flex items-center justify-center gap-1.5"
            >
              <HardDrive className="w-4 h-4 text-[#1e3a8a]" />
              <span>{t.backup}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsDisclaimerOpen(true);
                setMobileMenuOpen(false);
              }}
              className="glass-pill p-2.5 rounded-xl text-[#0b1d45] flex items-center justify-center gap-1.5"
            >
              <Info className="w-4 h-4 text-[#1e3a8a]" />
              <span>{t.demoNotice}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
