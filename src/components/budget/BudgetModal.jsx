import React, { useState, useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { EXPENSE_CATEGORIES } from '../../constants/categories';
import { formatCurrency, roundDecimal } from '../../utils/finance';
import { X, Target, Check, Trash2, AlertCircle } from 'lucide-react';

export default function BudgetModal() {
  const {
    isBudgetModalOpen,
    setIsBudgetModalOpen,
    editingBudgetCategory,
    budgets,
    setCategoryBudget,
    deleteCategoryBudget,
    categorySpendingMap,
    currency,
    lang,
    t,
  } = useFinance();

  const [categoryId, setCategoryId] = useState(EXPENSE_CATEGORIES[0].id);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isBudgetModalOpen) return;

    const initialCat = editingBudgetCategory || EXPENSE_CATEGORIES[0].id;
    setCategoryId(initialCat);

    const existingBudget = budgets.find((b) => b.categoryId === initialCat);
    if (existingBudget) {
      setAmount(String(existingBudget.amount));
    } else {
      const catObj = EXPENSE_CATEGORIES.find((c) => c.id === initialCat);
      setAmount(catObj ? String(catObj.defaultBudget) : '1000');
    }
    setError('');
  }, [isBudgetModalOpen, editingBudgetCategory, budgets]);

  const handleCategoryChange = (newCatId) => {
    setCategoryId(newCatId);
    const existing = budgets.find((b) => b.categoryId === newCatId);
    if (existing) {
      setAmount(String(existing.amount));
    } else {
      const catObj = EXPENSE_CATEGORIES.find((c) => c.id === newCatId);
      setAmount(catObj ? String(catObj.defaultBudget) : '1000');
    }
    setError('');
  };

  if (!isBudgetModalOpen) return null;

  
  const existingBudget = budgets.find((b) => b.categoryId === categoryId);
  const currentSpent = roundDecimal(categorySpendingMap[categoryId] || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) {
      setError(t.validationBudgetPositive);
      return;
    }

    setCategoryBudget(categoryId, num);
    setIsBudgetModalOpen(false);
  };

  const handleDelete = () => {
    deleteCategoryBudget(categoryId);
    setIsBudgetModalOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto glass-modal-backdrop flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-modal-title"
    >
      <div
        className="glass-modal tech-border-glow rounded-3xl max-w-md w-full p-6 sm:p-7 relative animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setIsBudgetModalOpen(false)}
          className="absolute right-4 top-4 p-2 text-slate-500 hover:text-[#0b1d45] rounded-xl glass-pill transition-colors focus-visible:ring-2 focus-visible:ring-[#1e3a8a]"
          aria-label={t.cancelBtn}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-5">
          <div className="p-3 bg-[#0b1d45] text-white rounded-2xl shadow-sm">
            <Target className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 id="budget-modal-title" className="text-base font-bold text-[#0b1d45]">
              {t.setBudgetModalTitle}
            </h3>
            <p className="text-xs text-slate-500">{t.setBudgetModalDesc}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Category Selector */}
          <div>
            <label
              htmlFor="budget-category"
              className="block text-xs font-semibold text-[#0b1d45] mb-1"
            >
              {t.expenseCategoryLabel}
            </label>
            <select
              id="budget-category"
              value={categoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full px-3 py-2 text-xs glass-input rounded-xl focus:ring-2 focus:ring-[#1e3a8a] text-[#0b1d45] font-medium"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {lang === 'am' ? cat.labelAm : cat.labelEn}
                </option>
              ))}
            </select>
          </div>

          {/* Current Spent info */}
          <div className="p-3 bg-blue-950/5 rounded-2xl border border-blue-900/15 text-xs flex items-center justify-between">
            <span className="text-slate-600 font-medium">{t.currentMonthSpendPill}</span>
            <span className="font-bold font-tech text-[#1e3a8a]">
              {formatCurrency(currentSpent, currency, lang)}
            </span>
          </div>

          {/* Budget Limit Input */}
          <div>
            <label
              htmlFor="budget-amount"
              className="block text-xs font-semibold text-[#0b1d45] mb-1"
            >
              {t.monthlyLimitField} ({currency})
            </label>
            <div className="relative">
              <input
                id="budget-amount"
                type="number"
                step="5"
                min="1"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (error) setError('');
                }}
                className="w-full px-3 py-2 text-sm font-tech font-bold glass-input rounded-xl focus:ring-2 focus:ring-[#1e3a8a] text-[#0b1d45]"
              />
            </div>
            {error && (
              <p role="alert" className="text-xs text-rose-700 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                {error}
              </p>
            )}
          </div>

          {/* Modal Actions */}
          <div className="pt-3 border-t border-blue-900/10 flex items-center justify-between">
            {existingBudget ? (
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-800 p-2 rounded-xl hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.removeBudgetBtn}</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsBudgetModalOpen(false)}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#0b1d45] glass-pill rounded-xl transition-all"
              >
                {t.cancelBtn}
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-bold text-white bg-[#0b1d45] hover:bg-[#143273] rounded-xl shadow-sm border border-[#0b1d45] active:scale-95 transition-all flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-[#1e3a8a]"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{t.saveBudgetBtn}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
