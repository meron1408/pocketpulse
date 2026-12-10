import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { ALL_CATEGORIES, getCategoryById } from '../../constants/categories';
import { formatCurrency, formatDateDisplay, exportToCSV, exportBackupJSON, roundDecimal } from '../../utils/finance';
import CategoryIcon from '../common/CategoryIcon';
import {
  Search,
  Filter,
  Plus,
  Download,
  Trash2,
  Edit3,
  X,
  RotateCcw,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  FileSpreadsheet,
} from 'lucide-react';

export default function TransactionList() {
  const {
    filteredTransactions,
    transactions,
    budgets,
    currency,
    lang,
    t,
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
    resetFilters,
    openAddModal,
    openEditModal,
    openDeleteConfirm,
  } = useFinance();

  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const activeFiltersCount =
    (searchQuery ? 1 : 0) +
    (typeFilter !== 'all' ? 1 : 0) +
    (categoryFilter !== 'all' ? 1 : 0) +
    (dateRangeFilter !== 'all' ? 1 : 0);

  const filteredTotals = filteredTransactions.reduce(
    (acc, tx) => {
      const amt = roundDecimal(tx.amount);
      if (tx.type === 'income') acc.income = roundDecimal(acc.income + amt);
      else acc.expense = roundDecimal(acc.expense + amt);
      return acc;
    },
    { income: 0, expense: 0 }
  );

  return (
    <div className="glass-card rounded-3xl p-6 space-y-5">
      {/* Top Header with Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-[#0b1d45] flex items-center gap-2">
              <div className="p-1.5 bg-blue-950/5 text-[#0b1d45] rounded-xl border border-blue-900/15 shadow-xs">
                <Wallet className="w-4 h-4" aria-hidden="true" />
              </div>
              <span>{t.transactionsHistory}</span>
            </h3>
            <span className="px-2.5 py-0.5 text-xs font-tech font-semibold bg-blue-950/5 text-[#1e3a8a] rounded-full border border-blue-900/15">
              {filteredTransactions.length} / {transactions.length}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{t.transactionsHistoryDesc}</p>
        </div>

        {/* Action Buttons: Add, Export */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => exportToCSV(transactions, lang)}
            className="glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-[#0b1d45] hover:bg-blue-950/5 text-xs font-semibold rounded-xl transition-all hover:scale-102 focus-visible:ring-2 focus-visible:ring-[#1e3a8a]"
            title="CSV Export"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={() => exportBackupJSON(transactions, budgets, currency, lang)}
            className="glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-[#0b1d45] hover:bg-blue-950/5 text-xs font-semibold rounded-xl transition-all hover:scale-102 focus-visible:ring-2 focus-visible:ring-[#1e3a8a]"
            title="JSON Backup"
          >
            <Download className="w-3.5 h-3.5 text-[#1e3a8a]" />
            <span>JSON</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0b1d45] hover:bg-[#143273] text-white text-xs font-bold rounded-xl shadow-sm border border-[#0b1d45] transition-all hover:scale-102 focus-visible:ring-2 focus-visible:ring-[#1e3a8a]"
          >
            <Plus className="w-4 h-4" />
            <span>{t.newTransaction}</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          {/* Keyword Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="search-transactions"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="glass-input w-full pl-9 pr-9 py-2 text-xs rounded-xl text-[#0b1d45] placeholder-slate-400"
              aria-label={t.searchPlaceholder}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0b1d45] p-0.5 rounded-md"
                id="clear-search-btn"
                aria-label="Clear search query"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Type Segment Control: All / Expense / Income */}
          <div className="flex items-center glass-pill p-1 rounded-2xl text-xs font-medium text-slate-600 shrink-0">
            <button
              id="filter-type-all"
              type="button"
              onClick={() => setTypeFilter('all')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                typeFilter === 'all'
                  ? 'bg-[#0b1d45] text-white shadow-sm font-bold'
                  : 'hover:text-[#0b1d45]'
              }`}
            >
              {t.allTypes}
            </button>
            <button
              id="filter-type-expense"
              type="button"
              onClick={() => setTypeFilter('expense')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                typeFilter === 'expense'
                  ? 'bg-rose-600 text-white shadow-sm font-bold'
                  : 'hover:text-rose-700'
              }`}
            >
              {t.expensesOnly}
            </button>
            <button
              id="filter-type-income"
              type="button"
              onClick={() => setTypeFilter('income')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                typeFilter === 'income'
                  ? 'bg-emerald-600 text-white shadow-sm font-bold'
                  : 'hover:text-emerald-700'
              }`}
            >
              {t.incomeOnly}
            </button>
          </div>

          {/* Category Dropdown */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="glass-pill text-xs rounded-xl px-3 py-2 text-[#0b1d45] font-medium cursor-pointer focus:ring-2 focus:ring-[#1e3a8a]"
            aria-label="Filter by category"
          >
            <option value="all">{t.allCategories}</option>
            <optgroup label={t.expensesOnly}>
              {ALL_CATEGORIES.slice(0, 12).map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {lang === 'am' ? cat.labelAm : cat.labelEn}
                </option>
              ))}
            </optgroup>
            <optgroup label={t.incomeOnly}>
              {ALL_CATEGORIES.slice(12).map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {lang === 'am' ? cat.labelAm : cat.labelEn}
                </option>
              ))}
            </optgroup>
          </select>

          {/* Dates & Sort Toggle */}
          <button
            type="button"
            onClick={() => setShowAdvancedFilters((prev) => !prev)}
            className={`glass-pill inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
              showAdvancedFilters || activeFiltersCount > 0
                ? 'bg-[#0b1d45] text-white border-[#0b1d45] shadow-sm'
                : 'text-[#0b1d45] hover:bg-blue-950/5'
            }`}
            aria-expanded={showAdvancedFilters}
            aria-label={t.datesAndSort}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{t.datesAndSort}</span>
            {activeFiltersCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-white text-[#0b1d45] font-tech text-[10px] flex items-center justify-center font-bold">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>

        {/* Advanced Filters Drawer */}
        {showAdvancedFilters && (
          <div className="p-4 bg-blue-950/[0.03] backdrop-blur-md rounded-2xl border border-blue-900/15 space-y-3 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  {t.dateRangeLabel}
                </label>
                <select
                  value={dateRangeFilter}
                  onChange={(e) => setDateRangeFilter(e.target.value)}
                  className="glass-input w-full text-xs rounded-xl p-2 text-[#0b1d45]"
                >
                  <option value="all">{t.allDates}</option>
                  <option value="this_month">{t.thisMonth}</option>
                  <option value="last_month">{t.lastMonth}</option>
                  <option value="last_30_days">{t.last30Days}</option>
                  <option value="custom">{t.customRange}</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  {t.sortOrderLabel}
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="glass-input w-full text-xs rounded-xl p-2 text-[#0b1d45]"
                >
                  <option value="date_desc">{t.sortDateDesc}</option>
                  <option value="date_asc">{t.sortDateAsc}</option>
                  <option value="amount_desc">{t.sortAmountDesc}</option>
                  <option value="amount_asc">{t.sortAmountAsc}</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="glass-pill w-full inline-flex items-center justify-center gap-1.5 p-2 text-xs font-semibold text-[#0b1d45] hover:bg-blue-950/5 rounded-xl transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#1e3a8a]" />
                  <span>{t.resetFilters}</span>
                </button>
              </div>
            </div>

            {dateRangeFilter === 'custom' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-blue-900/10">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1 font-medium">
                    {t.startDate}
                  </label>
                  <input
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="glass-input w-full text-xs rounded-xl p-2 text-[#0b1d45]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1 font-medium">
                    {t.endDate}
                  </label>
                  <input
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className="glass-input w-full text-xs rounded-xl p-2 text-[#0b1d45]"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Filter Summary Chips */}
        {activeFiltersCount > 0 && (
          <div className="glass-pill flex items-center justify-between text-xs p-2.5 rounded-2xl flex-wrap gap-2 border-blue-900/20">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-[#1e3a8a]">{t.filteredView}:</span>
              <span className="text-slate-600">
                {t.inflowTotal}{' '}
                <strong className="text-emerald-700 font-tech">+{formatCurrency(filteredTotals.income, currency, lang)}</strong>
              </span>
              <span className="text-slate-300">|</span>
              <span className="text-slate-600">
                {t.outflowTotal}{' '}
                <strong className="text-rose-700 font-tech">-{formatCurrency(filteredTotals.expense, currency, lang)}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs text-[#1e3a8a] hover:text-blue-700 font-semibold underline underline-offset-2 flex items-center gap-1"
            >
              {t.clearFilters}
            </button>
          </div>
        )}
      </div>

      {/* Transaction Table / List */}
      {transactions.length === 0 ? (
        <div className="p-12 text-center bg-blue-950/[0.03] backdrop-blur-md rounded-3xl border border-blue-900/10 flex flex-col items-center justify-center">
          <div className="w-14 h-14 rounded-2xl bg-[#0b1d45]/10 text-[#0b1d45] flex items-center justify-center mb-4 border border-blue-900/20 shadow-xs">
            <Wallet className="w-7 h-7" />
          </div>
          <h4 className="text-base font-bold text-[#0b1d45]">{t.noTransactionsYet}</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-md">{t.noTransactionsYetDesc}</p>
          <div className="flex items-center gap-3 mt-5 flex-wrap justify-center">
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0b1d45] hover:bg-[#143273] text-white text-xs font-bold rounded-xl shadow-sm border border-[#0b1d45] transition-all hover:scale-102"
            >
              <Plus className="w-4 h-4" />
              <span>{t.addFirstTransaction}</span>
            </button>
          </div>
        </div>
      ) : filteredTransactions.length === 0 ? (
        <div className="p-10 text-center bg-blue-950/[0.03] backdrop-blur-md rounded-3xl border border-blue-900/10 flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-2xl bg-blue-950/10 text-slate-500 flex items-center justify-center mb-3 border border-blue-900/15">
            <Search className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-bold text-[#0b1d45]">{t.noMatchingRecords}</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm">{t.noMatchingRecordsDesc}</p>
          <button
            type="button"
            onClick={resetFilters}
            className="glass-pill mt-4 px-4 py-2 text-[#1e3a8a] hover:text-[#0b1d45] text-xs font-bold rounded-xl"
          >
            {t.resetFilters}
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-blue-900/15 bg-white/80">
          <table
            className="w-full text-left text-xs border-collapse"
            aria-label={t.transactionsHistory}
          >
            <thead>
              <tr className="border-b border-[#0b1d45] bg-[#0b1d45] text-white font-bold uppercase tracking-wider">
                <th scope="col" className="py-3 px-3">
                  {t.dateHeader}
                </th>
                <th scope="col" className="py-3 px-3">
                  {t.categoryHeader}
                </th>
                <th scope="col" className="py-3 px-3">
                  {t.descriptionHeader}
                </th>
                <th scope="col" className="py-3 px-3 hidden sm:table-cell">
                  {t.accountHeader}
                </th>
                <th scope="col" className="py-3 px-3 text-right">
                  {t.amountHeader}
                </th>
                <th scope="col" className="py-3 px-3 text-right">
                  {t.actionsHeader}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-900/10">
              {filteredTransactions.map((tx) => {
                const category = getCategoryById(tx.categoryId, lang);
                const isIncome = tx.type === 'income';

                return (
                  <tr
                    key={tx.id}
                    className="hover:bg-blue-950/[0.04] transition-colors group focus-within:bg-blue-950/[0.06]"
                  >
                    <td className="py-3 px-3 font-medium font-tech text-slate-600 whitespace-nowrap">
                      {formatDateDisplay(tx.date, lang)}
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${category.bgClass}`}
                      >
                        <CategoryIcon name={category.icon} className="w-3.5 h-3.5" />
                        <span>{category.label}</span>
                      </span>
                    </td>

                    <td className="py-3 px-3 max-w-[240px]">
                      <div className="font-semibold text-[#0b1d45] truncate">{tx.title}</div>
                      {tx.notes && (
                        <div className="text-[11px] text-slate-500 truncate mt-0.5">
                          {tx.notes}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-3 hidden sm:table-cell text-slate-600 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-950/5 border border-blue-900/15 text-[11px] font-medium text-[#0b1d45]">
                        {tx.paymentMethod || 'ቴሌብር'}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <span
                        className={`font-bold font-tech inline-flex items-center gap-0.5 ${
                          isIncome ? 'text-emerald-700' : 'text-[#0b1d45]'
                        }`}
                      >
                        {isIncome ? (
                          <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 inline" />
                        ) : (
                          <ArrowDownLeft className="w-3.5 h-3.5 text-rose-600 inline" />
                        )}
                        {isIncome ? '+' : '-'}
                        {formatCurrency(tx.amount, currency, lang)}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(tx)}
                          className="glass-pill p-1.5 text-slate-600 hover:text-[#1e3a8a] rounded-lg transition-all"
                          title={`Edit ${tx.title}`}
                          aria-label={`Edit ${tx.title}`}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openDeleteConfirm(tx)}
                          className="glass-pill p-1.5 text-slate-600 hover:text-rose-700 hover:bg-rose-50 hover:border-rose-300 rounded-lg transition-all"
                          title={`Delete ${tx.title}`}
                          aria-label={`Delete ${tx.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
