import React, { useEffect, useRef } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, formatDateDisplay } from '../../utils/finance';
import { getCategoryById } from '../../constants/categories';
import { AlertTriangle, Trash2, X } from 'lucide-react';

export default function DeleteConfirmModal() {
  const {
    isDeleteConfirmOpen,
    setIsDeleteConfirmOpen,
    deletingTransaction,
    deleteTransaction,
    currency,
    lang,
    t,
  } = useFinance();

  const deleteBtnRef = useRef(null);

  useEffect(() => {
    if (isDeleteConfirmOpen) {
      deleteBtnRef.current?.focus();
    }
  }, [isDeleteConfirmOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isDeleteConfirmOpen) {
        setIsDeleteConfirmOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDeleteConfirmOpen, setIsDeleteConfirmOpen]);

  if (!isDeleteConfirmOpen || !deletingTransaction) return null;

  const category = getCategoryById(deletingTransaction.categoryId, lang);

  const handleConfirm = () => {
    deleteTransaction(deletingTransaction.id);
    setIsDeleteConfirmOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto glass-modal-backdrop flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-desc"
    >
      <div
        className="glass-modal tech-border-glow rounded-3xl max-w-md w-full p-6 sm:p-7 relative animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setIsDeleteConfirmOpen(false)}
          className="absolute right-4 top-4 p-2 text-slate-500 hover:text-[#0b1d45] rounded-xl glass-pill transition-colors"
          aria-label={t.cancelBtn}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-4">
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 rounded-2xl shrink-0">
            <AlertTriangle className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h3 id="delete-dialog-title" className="text-base font-bold text-[#0b1d45]">
              {t.deleteDialogTitle}
            </h3>
            <p id="delete-dialog-desc" className="text-xs text-slate-600 mt-1 leading-relaxed">
              {t.deleteDialogDesc}
            </p>
          </div>
        </div>

        {/* Transaction Summary Preview */}
        <div className="my-4 p-3.5 bg-blue-950/5 rounded-2xl border border-blue-900/15 text-xs space-y-1.5">
          <div className="flex justify-between font-bold text-[#0b1d45]">
            <span className="truncate max-w-[200px]">{deletingTransaction.title}</span>
            <span
              className={`font-tech ${
                deletingTransaction.type === 'income' ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {deletingTransaction.type === 'income' ? '+' : '-'}
              {formatCurrency(deletingTransaction.amount, currency, lang)}
            </span>
          </div>
          <div className="flex justify-between text-slate-500 text-[11px] font-medium">
            <span>{category.label}</span>
            <span className="font-tech">{formatDateDisplay(deletingTransaction.date, lang)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => setIsDeleteConfirmOpen(false)}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-[#0b1d45] glass-pill rounded-xl transition-all focus-visible:ring-2 focus-visible:ring-[#1e3a8a]"
          >
            {t.cancelBtn}
          </button>
          <button
            ref={deleteBtnRef}
            type="button"
            onClick={handleConfirm}
            className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm border border-rose-600 active:scale-95 transition-all flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.confirmDeleteBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
