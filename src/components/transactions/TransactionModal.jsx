import React, { useState, useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  ETHIOPIAN_PAYMENT_METHODS,
} from '../../constants/categories';
import { roundDecimal } from '../../utils/finance';
import { X, Check, AlertCircle, Plus, Edit3 } from 'lucide-react';

export default function TransactionModal() {
  const {
    isAddEditOpen,
    setIsAddEditOpen,
    editingTransaction,
    addTransaction,
    updateTransaction,
    currency,
    lang,
    t,
  } = useFinance();

  const isEditing = Boolean(editingTransaction);

  const [type, setType] = useState('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(EXPENSE_CATEGORIES[0].id);
  const [date, setDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(
    lang === 'am' ? ETHIOPIAN_PAYMENT_METHODS[0].labelAm : ETHIOPIAN_PAYMENT_METHODS[0].labelEn
  );
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isAddEditOpen) return;

    if (editingTransaction) {
      setType(editingTransaction.type || 'expense');
      setTitle(editingTransaction.title || '');
      setAmount(editingTransaction.amount ? String(editingTransaction.amount) : '');
      setCategoryId(editingTransaction.categoryId || EXPENSE_CATEGORIES[0].id);
      setDate(editingTransaction.date || new Date().toISOString().split('T')[0]);
      setPaymentMethod(
        editingTransaction.paymentMethod ||
          (lang === 'am' ? ETHIOPIAN_PAYMENT_METHODS[0].labelAm : ETHIOPIAN_PAYMENT_METHODS[0].labelEn)
      );
      setNotes(editingTransaction.notes || '');
    } else {
      setType('expense');
      setTitle('');
      setAmount('');
      setCategoryId(EXPENSE_CATEGORIES[0].id);
      setDate(new Date().toISOString().split('T')[0]);
      setPaymentMethod(
        lang === 'am' ? ETHIOPIAN_PAYMENT_METHODS[0].labelAm : ETHIOPIAN_PAYMENT_METHODS[0].labelEn
      );
      setNotes('');
    }
    setErrors({});
  }, [isAddEditOpen, editingTransaction, lang]);

  const handleTypeChange = (newType) => {
    setType(newType);
    if (newType === 'expense') {
      if (!EXPENSE_CATEGORIES.some((c) => c.id === categoryId)) {
        setCategoryId(EXPENSE_CATEGORIES[0].id);
      }
    } else {
      if (!INCOME_CATEGORIES.some((c) => c.id === categoryId)) {
        setCategoryId(INCOME_CATEGORIES[0].id);
      }
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isAddEditOpen) {
        setIsAddEditOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAddEditOpen, setIsAddEditOpen]);

  if (!isAddEditOpen) return null;

  const validate = () => {
    const newErrors = {};
    if (!title.trim()) {
      newErrors.title = t.validationTitleRequired;
    }
    const numAmount = parseFloat(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      newErrors.amount = t.validationAmountRequired;
    }
    if (!date) {
      newErrors.date = t.validationDateRequired;
    }
    if (!categoryId) {
      newErrors.categoryId = t.validationCategoryRequired;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      type,
      title: title.trim(),
      amount: roundDecimal(parseFloat(amount)),
      categoryId,
      date,
      paymentMethod,
      notes: notes.trim(),
    };

    if (isEditing) {
      updateTransaction(editingTransaction.id, payload);
    } else {
      addTransaction(payload);
    }
    setIsAddEditOpen(false);
  };

  const availableCategories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto glass-modal-backdrop flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div
        className="glass-modal tech-border-glow rounded-3xl max-w-lg w-full p-6 sm:p-7 relative animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setIsAddEditOpen(false)}
          className="absolute right-5 top-5 p-2 text-slate-500 hover:text-[#0b1d45] rounded-xl glass-pill transition-colors focus-visible:ring-2 focus-visible:ring-[#1e3a8a]"
          aria-label={t.cancelBtn}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-5">
          <div
            className={`p-2.5 rounded-2xl border shadow-xs ${
              isEditing
                ? 'bg-[#0b1d45] border-[#0b1d45] text-white'
                : 'bg-emerald-600 border-emerald-600 text-white'
            }`}
          >
            {isEditing ? <Edit3 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
          </div>
          <div>
            <h3 id="tx-modal-title" className="text-base sm:text-lg font-bold text-[#0b1d45]">
              {isEditing ? t.editTransactionTitle : t.newTransactionTitle}
            </h3>
            <p className="text-xs text-slate-500">
              {type === 'expense' ? t.titleFieldExpense : t.titleFieldIncome}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Segment */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              {t.transactionTypeLabel}
            </label>
            <div className="grid grid-cols-2 gap-2 bg-blue-950/5 border border-blue-900/15 p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => handleTypeChange('expense')}
                className={`py-2 text-xs font-bold rounded-xl transition-all border ${
                  type === 'expense'
                    ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                    : 'border-transparent text-slate-600 hover:text-[#0b1d45]'
                }`}
              >
                {t.expenseOutflow}
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('income')}
                className={`py-2 text-xs font-bold rounded-xl transition-all border ${
                  type === 'income'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'border-transparent text-slate-600 hover:text-[#0b1d45]'
                }`}
              >
                {t.incomeInflow}
              </button>
            </div>
          </div>

          {/* Amount & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="tx-amount" className="block text-xs font-semibold text-[#0b1d45] mb-1">
                {t.amountFieldLabel} ({currency}) <span className="text-rose-600">*</span>
              </label>
              <input
                id="tx-amount"
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (errors.amount) setErrors((prev) => ({ ...prev, amount: null }));
                }}
                placeholder="0.00"
                className={`w-full px-3 py-2 text-sm font-tech glass-input rounded-xl focus:ring-2 focus:ring-[#1e3a8a] font-bold text-[#0b1d45] ${
                  errors.amount ? '!border-rose-500 !bg-rose-50' : ''
                }`}
                aria-invalid={Boolean(errors.amount)}
              />
              {errors.amount && (
                <p role="alert" className="text-xs text-rose-700 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                  {errors.amount}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="tx-date" className="block text-xs font-semibold text-[#0b1d45] mb-1">
                {t.dateFieldLabel} <span className="text-rose-600">*</span>
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors((prev) => ({ ...prev, date: null }));
                }}
                className={`w-full px-3 py-2 text-xs font-tech glass-input rounded-xl focus:ring-2 focus:ring-[#1e3a8a] text-[#0b1d45] ${
                  errors.date ? '!border-rose-500 !bg-rose-50' : ''
                }`}
                aria-invalid={Boolean(errors.date)}
              />
              {errors.date && (
                <p role="alert" className="text-xs text-rose-700 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                  {errors.date}
                </p>
              )}
            </div>
          </div>

          {/* Title / Description */}
          <div>
            <label htmlFor="tx-title" className="block text-xs font-semibold text-[#0b1d45] mb-1">
              {type === 'expense' ? t.titleFieldExpense : t.titleFieldIncome}{' '}
              <span className="text-rose-600">*</span>
            </label>
            <input
              id="tx-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: null }));
              }}
              placeholder={type === 'expense' ? t.titlePlaceholderExpense : t.titlePlaceholderIncome}
              className={`w-full px-3 py-2 text-xs glass-input rounded-xl focus:ring-2 focus:ring-[#1e3a8a] text-[#0b1d45] font-medium ${
                errors.title ? '!border-rose-500 !bg-rose-50' : ''
              }`}
              aria-invalid={Boolean(errors.title)}
            />
            {errors.title && (
              <p role="alert" className="text-xs text-rose-700 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                {errors.title}
              </p>
            )}
          </div>

          {/* Category Selector */}
          <div>
            <label htmlFor="tx-category" className="block text-xs font-semibold text-[#0b1d45] mb-1">
              {t.categoryFieldLabel} <span className="text-rose-600">*</span>
            </label>
            <select
              id="tx-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 text-xs glass-input rounded-xl focus:ring-2 focus:ring-[#1e3a8a] text-[#0b1d45] font-medium"
            >
              {availableCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {lang === 'am' ? cat.labelAm : cat.labelEn}
                </option>
              ))}
            </select>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label htmlFor="tx-payment" className="block text-xs font-semibold text-[#0b1d45] mb-1">
              {t.paymentMethodLabel}
            </label>
            <select
              id="tx-payment"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full px-3 py-2 text-xs glass-input rounded-xl focus:ring-2 focus:ring-[#1e3a8a] text-[#0b1d45] font-medium"
            >
              {ETHIOPIAN_PAYMENT_METHODS.map((pm) => (
                <option key={pm.id} value={lang === 'am' ? pm.labelAm : pm.labelEn}>
                  {lang === 'am' ? pm.labelAm : pm.labelEn}
                </option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="tx-notes" className="block text-xs font-semibold text-[#0b1d45] mb-1">
              {t.notesFieldLabel}
            </label>
            <textarea
              id="tx-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.notesPlaceholder}
              className="w-full px-3 py-2 text-xs glass-input rounded-xl focus:ring-2 focus:ring-[#1e3a8a] text-[#0b1d45] font-medium"
            />
          </div>

          {/* Modal Actions */}
          <div className="pt-3 border-t border-blue-900/10 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsAddEditOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-[#0b1d45] glass-pill rounded-xl transition-all"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-[#0b1d45] hover:bg-[#143273] rounded-xl shadow-sm border border-[#0b1d45] active:scale-95 transition-all flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-[#1e3a8a]"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isEditing ? t.updateTransactionBtn : t.saveTransactionBtn}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
