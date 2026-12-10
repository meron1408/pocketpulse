import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { getCategoryById } from '../../constants/categories';
import { formatCurrency, roundDecimal } from '../../utils/finance';
import CategoryIcon from '../common/CategoryIcon';
import {
  Target,
  Edit2,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export default function BudgetSection() {
  const {
    budgets,
    categorySpendingMap,
    currency,
    lang,
    t,
    openBudgetModal,
    showBudgetGuidance,
    toggleBudgetGuidance,
  } = useFinance();

  const [filterView, setFilterView] = useState('all'); // 'all', 'near_limit', 'over_budget'

  const budgetItems = budgets.map((b) => {
    const category = getCategoryById(b.categoryId, lang);
    const spent = roundDecimal(categorySpendingMap[b.categoryId] || 0);
    const target = roundDecimal(Number(b.amount) || 0);
    const remaining = roundDecimal(target - spent);
    const percent = target > 0 ? (spent / target) * 100 : 0;
    const isOver = spent > target && target > 0;
    const isNear = percent >= 80 && !isOver;

    return {
      ...b,
      category,
      spent,
      target,
      remaining,
      percent,
      isOver,
      isNear,
    };
  });

  const filteredBudgets = budgetItems.filter((item) => {
    if (filterView === 'over_budget') return item.isOver;
    if (filterView === 'near_limit') return item.isNear || item.isOver;
    return true;
  });

  const overBudgetCount = budgetItems.filter((b) => b.isOver).length;
  const nearLimitCount = budgetItems.filter((b) => b.isNear).length;

  return (
    <section id="budget-section" aria-label={t.monthlyBudgets || "Monthly Budgets"} className="glass-card tech-border-glow rounded-3xl p-6 space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-base font-bold text-[#0b1d45] flex items-center gap-2">
              <div className="p-1.5 bg-blue-950/5 text-[#0b1d45] rounded-xl border border-blue-900/15 shadow-xs">
                <Target className="w-4 h-4" aria-hidden="true" />
              </div>
              <span>{t.categoryBudgets}</span>
            </h3>
            {overBudgetCount > 0 ? (
              <span className="px-2.5 py-0.5 text-xs font-semibold bg-rose-50 text-rose-700 rounded-full border border-rose-200 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                {overBudgetCount} {t.overBudgetAlert}
              </span>
            ) : (
              <span className="px-2.5 py-0.5 text-xs font-semibold bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                {t.allBudgetsTracked}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{t.categoryBudgetsDesc}</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Quick Filter Tabs */}
          <div className="flex items-center glass-pill p-1 rounded-2xl text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setFilterView('all')}
              className={`px-3 py-1 rounded-xl transition-all ${
                filterView === 'all'
                  ? 'bg-[#0b1d45] text-white shadow-xs font-bold'
                  : 'hover:text-[#0b1d45]'
              }`}
            >
              {t.allTab} ({budgetItems.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterView('near_limit')}
              className={`px-3 py-1 rounded-xl transition-all ${
                filterView === 'near_limit'
                  ? 'bg-[#0b1d45] text-white shadow-xs font-bold'
                  : 'hover:text-[#0b1d45]'
              }`}
            >
              {t.alertsTab} ({overBudgetCount + nearLimitCount})
            </button>
          </div>

          <button
            type="button"
            onClick={() => openBudgetModal()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0b1d45] hover:bg-[#143273] text-white text-xs font-bold rounded-xl shadow-sm border border-[#0b1d45] transition-all hover:scale-102 focus-visible:ring-2 focus-visible:ring-[#1e3a8a]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.manageBudgets}</span>
          </button>
        </div>
      </div>

      {/* Grid of Category Budgets */}
      {filteredBudgets.length === 0 ? (
        <div className="p-8 text-center bg-blue-950/[0.03] backdrop-blur-xs rounded-2xl border border-blue-900/10">
          <p className="text-sm font-semibold text-[#0b1d45]">{t.noBudgetsFound}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBudgets.map((item) => {
            const { category, spent, target, remaining, percent, isOver, isNear } = item;

            return (
              <div
                key={item.categoryId}
                className={`p-4 rounded-2xl border transition-all duration-200 relative group flex flex-col justify-between backdrop-blur-md ${
                  isOver
                    ? 'border-rose-300 bg-rose-50/80 shadow-xs'
                    : isNear
                    ? 'border-amber-300 bg-amber-50/75 shadow-xs'
                    : 'glass-card-interactive'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`p-2.5 rounded-xl border ${category.bgClass} shadow-2xs shrink-0`}>
                        <CategoryIcon name={category.icon} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-[#0b1d45] truncate">
                          {category.label}
                        </h4>
                        <span className="text-[11px] font-tech text-slate-500">
                          {lang === 'am' ? 'ገደብ:' : 'Limit:'} {formatCurrency(target, currency, lang)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openBudgetModal(item.categoryId)}
                      className="glass-pill p-1.5 text-slate-500 hover:text-[#1e3a8a] rounded-lg transition-all"
                      title={`${t.adjustBudget} ${category.label}`}
                      aria-label={`${t.adjustBudget} ${category.label}`}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between text-xs">
                    <span className="text-slate-600">
                      {t.spentSoFar}{' '}
                      <strong className="text-[#0b1d45] font-tech font-bold">
                        {formatCurrency(spent, currency, lang)}
                      </strong>
                    </span>
                    <span
                      className={`font-tech font-semibold ${
                        isOver ? 'text-rose-700' : isNear ? 'text-amber-700' : 'text-[#1e3a8a]'
                      }`}
                    >
                      {percent.toFixed(0)}%
                    </span>
                  </div>

                  <div className="mt-1.5 w-full bg-blue-950/10 border border-blue-900/10 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isOver
                          ? 'bg-rose-600'
                          : isNear
                          ? 'bg-amber-500'
                          : 'bg-gradient-to-r from-[#0b1d45] to-blue-600'
                      }`}
                      style={{ width: `${Math.min(100, percent)}%` }}
                      role="progressbar"
                      aria-valuenow={percent}
                      aria-valuemin="0"
                      aria-valuemax="100"
                      aria-label={`${category.label}: ${percent.toFixed(0)}%`}
                    />
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-blue-900/10 flex items-center justify-between text-xs">
                  {isOver ? (
                    <span className="text-rose-700 font-tech font-semibold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                      {t.overLimitBy} {formatCurrency(Math.abs(remaining), currency, lang)}
                    </span>
                  ) : (
                    <span className="text-slate-600">
                      {t.remainingBudget}{' '}
                      <strong className="text-emerald-700 font-tech font-semibold">
                        {formatCurrency(remaining, currency, lang)}
                      </strong>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => openBudgetModal(item.categoryId)}
                    className="text-[11px] text-[#1e3a8a] hover:text-blue-700 font-semibold"
                  >
                    {t.adjustBudget}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Optional Contextual Guidance Box */}
      <div className="pt-2">
        <div className="rounded-2xl border border-blue-900/15 bg-gradient-to-r from-blue-950/[0.04] to-white p-4 backdrop-blur-md">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-[#0b1d45] text-white rounded-xl shadow-xs shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-[0.12em] text-[#0b1d45]">
                  {t.budgetGuidanceTitle}
                </h4>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  {t.budgetGuidanceSubtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleBudgetGuidance}
              className="glass-pill inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#0b1d45] hover:bg-blue-950/5 rounded-lg transition-colors"
            >
              <span>{showBudgetGuidance ? t.hideGuidance : t.showGuidance}</span>
              {showBudgetGuidance ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {showBudgetGuidance && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3 pt-3 border-t border-blue-900/10 animate-fade-in text-xs text-slate-600">
              <div className="p-3 bg-white rounded-xl border border-blue-900/10 hover:border-[#1e3a8a]/30 transition-colors">
                <h5 className="font-bold text-[#0b1d45] mb-1">{t.guidanceEqubTitle}</h5>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {t.guidanceEqubBody}
                </p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-blue-900/10 hover:border-[#1e3a8a]/30 transition-colors">
                <h5 className="font-bold text-[#0b1d45] mb-1">{t.guidanceFamilyTitle}</h5>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {t.guidanceFamilyBody}
                </p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-blue-900/10 hover:border-[#1e3a8a]/30 transition-colors">
                <h5 className="font-bold text-[#0b1d45] mb-1">{t.guidanceFlexibleTitle}</h5>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {t.guidanceFlexibleBody}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
