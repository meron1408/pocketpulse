import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, getMonthName, shiftMonthKey, getCurrentMonthKey } from '../../utils/finance';
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Target,
  ChevronLeft,
  ChevronRight,
  Calendar,
  PlusCircle,
} from 'lucide-react';

export default function MonthlySummaryCards() {
  const {
    monthlySummary,
    currency,
    lang,
    t,
    activeMonth,
    setActiveMonth,
    openAddModal,
    openBudgetModal,
  } = useFinance();

  const {
    totalIncome,
    totalExpense,
    incomeCount,
    expenseCount,
    netBalance,
    savingsRate,
    totalBudget,
    budgetRemaining,
    budgetPercentUsed,
  } = monthlySummary;

  const currentMonthKey = getCurrentMonthKey();
  const isCurrentMonth = activeMonth === currentMonthKey;

  const handlePrevMonth = () => {
    setActiveMonth(shiftMonthKey(activeMonth, -1));
  };

  const handleNextMonth = () => {
    setActiveMonth(shiftMonthKey(activeMonth, 1));
  };

  return (
    <div className="space-y-4">
      {/* Month Navigator Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 glass-card tech-border-glow p-4 rounded-3xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-950/5 text-[#0b1d45] rounded-2xl border border-blue-900/15 shadow-xs shrink-0">
            <Calendar className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-bold text-[#0b1d45] tracking-tight">
                {getMonthName(activeMonth, lang)}
              </h2>
              {isCurrentMonth ? (
                <span className="px-2.5 py-0.5 text-[11px] font-semibold tracking-wide bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
                  {t.currentMonth}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveMonth(currentMonthKey)}
                  className="text-xs text-[#1e3a8a] hover:text-blue-700 font-semibold underline underline-offset-2"
                >
                  {t.jumpToToday}
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500">{t.monthlySummaryHeading}</p>
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="glass-pill p-2 text-slate-600 hover:text-[#0b1d45] rounded-xl transition-all hover:scale-105 focus-visible:ring-2 focus-visible:ring-[#1e3a8a]"
            aria-label="Previous month"
            title="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setActiveMonth('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all focus-visible:ring-2 focus-visible:ring-[#1e3a8a] ${
              activeMonth === 'all'
                ? 'bg-[#0b1d45] text-white shadow-sm border border-[#0b1d45]'
                : 'glass-pill text-slate-700 hover:text-[#0b1d45] hover:scale-102'
            }`}
          >
            {t.allTime}
          </button>

          <button
            type="button"
            onClick={handleNextMonth}
            className="glass-pill p-2 text-slate-600 hover:text-[#0b1d45] rounded-xl transition-all hover:scale-105 focus-visible:ring-2 focus-visible:ring-[#1e3a8a]"
            aria-label="Next month"
            title="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="ml-2 inline-flex items-center gap-1.5 px-4 py-2 bg-[#0b1d45] hover:bg-[#143273] text-white text-xs font-bold rounded-xl shadow-sm border border-[#0b1d45] transition-all hover:scale-102 focus-visible:ring-2 focus-visible:ring-[#1e3a8a]"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t.addEntry}</span>
          </button>
        </div>
      </div>

      {/* 4 Responsive Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Inflow */}
        <div className="glass-card-interactive tech-border-glow rounded-3xl p-5 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                {t.monthlyInflow}
              </span>
              <p className="text-xl sm:text-2xl font-bold font-tech text-[#0b1d45] mt-1.5 tracking-tight">
                {formatCurrency(totalIncome, currency, lang)}
              </p>
            </div>
            <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-200 shadow-xs shrink-0" aria-hidden="true">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-blue-900/10 flex items-center justify-between text-xs text-slate-500">
            <span className="font-tech">
              {incomeCount} {t.depositsCount}
            </span>
            <span className="text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full text-[11px]">
              {t.activeInflow}
            </span>
          </div>
        </div>

        {/* Card 2: Total Outflow */}
        <div className="glass-card-interactive tech-border-glow rounded-3xl p-5 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                {t.totalOutflow}
              </span>
              <p className="text-xl sm:text-2xl font-bold font-tech text-[#0b1d45] mt-1.5 tracking-tight">
                {formatCurrency(totalExpense, currency, lang)}
              </p>
            </div>
            <div className="p-2.5 bg-rose-50 text-rose-700 rounded-2xl border border-rose-200 shadow-xs shrink-0" aria-hidden="true">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-blue-900/10 flex items-center justify-between text-xs text-slate-500">
            <span className="font-tech">
              {expenseCount} {t.transactionsCount}
            </span>
            <span className="text-slate-700 font-tech font-medium">
              {totalIncome > 0
                ? `${((totalExpense / totalIncome) * 100).toFixed(0)}% ${lang === 'am' ? 'ከገቢ' : 'of income'}`
                : '—'}
            </span>
          </div>
        </div>

        {/* Card 3: Net Remaining Cash Flow */}
        <div className="glass-card-interactive tech-border-glow rounded-3xl p-5 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                {t.netRemaining}
              </span>
              <p
                className={`text-xl sm:text-2xl font-bold font-tech mt-1.5 tracking-tight ${
                  netBalance >= 0 ? 'text-[#1e3a8a]' : 'text-rose-600'
                }`}
              >
                {netBalance >= 0 ? '+' : ''}
                {formatCurrency(netBalance, currency, lang)}
              </p>
            </div>
            <div
              className={`p-2.5 rounded-2xl border shadow-xs shrink-0 ${
                netBalance >= 0
                  ? 'bg-blue-950/5 text-[#0b1d45] border-blue-900/15'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
              aria-hidden="true"
            >
              <PiggyBank className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-blue-900/10 flex items-center justify-between text-xs">
            <span className="text-slate-500">{t.savingsRate}</span>
            <span
              className={`font-tech font-semibold px-2.5 py-0.5 rounded-full border text-[11px] ${
                savingsRate >= 20
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : savingsRate >= 0
                  ? 'bg-blue-50 text-[#1e3a8a] border-blue-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              {savingsRate >= 0 ? '+' : ''}
              {savingsRate.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Card 4: Total Budget Target & Meter */}
        <div className="glass-card-interactive tech-border-glow rounded-3xl p-5 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                  {t.monthlyBudget}
                </span>
                <button
                  type="button"
                  onClick={() => openBudgetModal()}
                  className="text-[10px] text-[#1e3a8a] hover:text-blue-700 font-semibold underline underline-offset-2"
                >
                  {t.adjustBudget}
                </button>
              </div>
              <p className="text-xl sm:text-2xl font-bold font-tech text-[#0b1d45] mt-1.5 tracking-tight">
                {formatCurrency(totalBudget, currency, lang)}
              </p>
            </div>
            <div className="p-2.5 bg-amber-50 text-amber-700 rounded-2xl border border-amber-200 shadow-xs shrink-0" aria-hidden="true">
              <Target className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-3">
            <div className="w-full bg-blue-950/10 rounded-full h-2 overflow-hidden border border-blue-900/15">
              <div
                className={`h-full transition-all duration-300 rounded-full ${
                  budgetPercentUsed > 100
                    ? 'bg-rose-600'
                    : budgetPercentUsed > 80
                    ? 'bg-amber-500'
                    : 'bg-gradient-to-r from-[#0b1d45] to-blue-600'
                }`}
                style={{ width: `${Math.min(100, budgetPercentUsed)}%` }}
                aria-label={`${t.budgetUsed}: ${budgetPercentUsed.toFixed(1)}%`}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
              <span className="font-tech">{budgetPercentUsed.toFixed(0)}% {t.budgetUsed}</span>
              <span
                className={`font-tech font-semibold ${
                  budgetRemaining >= 0 ? 'text-emerald-700' : 'text-rose-600 font-bold'
                }`}
              >
                {budgetRemaining >= 0
                  ? `${formatCurrency(budgetRemaining, currency, lang)} ${t.budgetRemaining}`
                  : `${formatCurrency(Math.abs(budgetRemaining), currency, lang)} ${t.budgetOver}`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
