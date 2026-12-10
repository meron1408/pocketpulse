import React, { useState, useMemo } from 'react';
import { useFinance } from '../../context/FinanceContext';
import {
  formatCurrency,
  getMonthName,
  shiftMonthKey,
  getCurrentMonthKey,
  roundDecimal,
} from '../../utils/finance';
import { BarChart3, Table } from 'lucide-react';

export default function CashFlowTrendChart() {
  const { transactions, currency, lang, t, activeMonth, setActiveMonth } = useFinance();
  const [showTableAlternative, setShowTableAlternative] = useState(false);
  const [focusedBar, setFocusedBar] = useState(null);

  // Compute stats for past 4 months safely
  const monthlyData = useMemo(() => {
    const baseMonth = getCurrentMonthKey();
    const months = [
      shiftMonthKey(baseMonth, -3),
      shiftMonthKey(baseMonth, -2),
      shiftMonthKey(baseMonth, -1),
      baseMonth,
    ];

    return months.map((monthKey) => {
      let rawIncome = 0;
      let rawExpense = 0;

      transactions.forEach((t) => {
        if (t.date && t.date.startsWith(monthKey)) {
          const amt = roundDecimal(t.amount);
          if (t.type === 'income') rawIncome += amt;
          else rawExpense += amt;
        }
      });

      const income = roundDecimal(rawIncome);
      const expense = roundDecimal(rawExpense);
      const net = roundDecimal(income - expense);

      return {
        monthKey,
        label: getMonthName(monthKey, lang).split(' ')[0],
        fullMonthName: getMonthName(monthKey, lang),
        income,
        expense,
        net,
      };
    });
  }, [transactions, lang]);

  // Max value for bar scaling
  const maxVal = useMemo(() => {
    let m = 2000;
    monthlyData.forEach((d) => {
      if (d.income > m) m = d.income;
      if (d.expense > m) m = d.expense;
    });
    return Math.ceil(m / 1000) * 1000;
  }, [monthlyData]);

  const chartHeight = 160;

  return (
    <div className="glass-card rounded-3xl p-6 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-[#0b1d45] flex items-center gap-2">
            <div className="p-1.5 bg-blue-950/5 text-[#0b1d45] rounded-xl border border-blue-900/15 shadow-xs">
              <BarChart3 className="w-4 h-4" aria-hidden="true" />
            </div>
            <span>{t.cashFlowTrend}</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{t.trendChartDesc}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowTableAlternative((prev) => !prev)}
          className="glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0b1d45] hover:bg-blue-950/5 rounded-xl transition-all focus-visible:ring-2 focus-visible:ring-[#1e3a8a]"
          aria-label={showTableAlternative ? t.showChart : t.tableView}
        >
          <Table className="w-3.5 h-3.5 text-[#1e3a8a]" aria-hidden="true" />
          <span>{showTableAlternative ? t.showChart : t.tableView}</span>
        </button>
      </div>

      {showTableAlternative ? (
        /* Accessible Table Alternative */
        <div className="flex-1 overflow-x-auto rounded-2xl border border-blue-900/15 bg-white/80">
          <table
            className="w-full text-left text-xs text-slate-700 border-collapse"
            aria-label={t.cashFlowTrend}
          >
            <thead>
              <tr className="border-b border-[#0b1d45] bg-[#0b1d45] text-white font-bold uppercase tracking-wider">
                <th scope="col" className="py-2.5 px-3">
                  {lang === 'am' ? 'ወር' : 'Month'}
                </th>
                <th scope="col" className="py-2.5 px-3 text-right">
                  {t.incomeLabel}
                </th>
                <th scope="col" className="py-2.5 px-3 text-right">
                  {t.expenseLabel}
                </th>
                <th scope="col" className="py-2.5 px-3 text-right">
                  {t.netLabel}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-900/10">
              {monthlyData.map((d) => (
                <tr key={d.monthKey} className="hover:bg-blue-950/[0.04] transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-[#0b1d45]">{d.fullMonthName}</td>
                  <td className="py-2.5 px-3 text-right font-medium font-tech text-emerald-700">
                    +{formatCurrency(d.income, currency, lang)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-medium font-tech text-rose-700">
                    -{formatCurrency(d.expense, currency, lang)}
                  </td>
                  <td
                    className={`py-2.5 px-3 text-right font-bold font-tech ${
                      d.net >= 0 ? 'text-[#1e3a8a]' : 'text-amber-700'
                    }`}
                  >
                    {d.net >= 0 ? '+' : ''}
                    {formatCurrency(d.net, currency, lang)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Bar Chart with Grid and Accessible Bars */
        <div className="flex-1 flex flex-col justify-end">
          <div
            className="grid grid-cols-4 gap-3 pt-4 items-end border-b border-blue-900/15 pb-2 relative"
            style={{ height: `${chartHeight}px` }}
            role="region"
            aria-label={t.cashFlowTrend}
          >
            {/* Grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-60">
              <div className="border-b border-dashed border-blue-900/15 w-full" />
              <div className="border-b border-dashed border-blue-900/15 w-full" />
              <div className="border-b border-dashed border-blue-900/15 w-full" />
            </div>

            {monthlyData.map((d) => {
              const incomeHeight = maxVal > 0 ? (d.income / maxVal) * (chartHeight - 32) : 0;
              const expenseHeight = maxVal > 0 ? (d.expense / maxVal) * (chartHeight - 32) : 0;
              const isSelectedMonth = activeMonth === d.monthKey;

              return (
                <div
                  key={d.monthKey}
                  className={`flex flex-col items-center h-full justify-end group cursor-pointer relative p-1.5 rounded-xl transition-all ${
                    isSelectedMonth
                      ? 'bg-blue-950/10 ring-1 ring-[#1e3a8a]/50 shadow-xs'
                      : 'hover:bg-blue-950/[0.04]'
                  }`}
                  onClick={() => setActiveMonth(d.monthKey)}
                  onMouseEnter={() => setFocusedBar(d.monthKey)}
                  onMouseLeave={() => setFocusedBar(null)}
                  tabIndex={0}
                  role="button"
                  aria-label={`${d.fullMonthName}: ${t.incomeLabel} ${formatCurrency(
                    d.income,
                    currency,
                    lang
                  )}, ${t.expenseLabel} ${formatCurrency(d.expense, currency, lang)}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveMonth(d.monthKey);
                    }
                  }}
                >
                  {/* Floating tooltip */}
                  {focusedBar === d.monthKey && (
                    <div
                      className="absolute -top-12 left-1/2 -translate-x-1/2 bg-[#0b1d45] text-white font-tech text-[11px] py-1.5 px-3 rounded-xl pointer-events-none z-20 whitespace-nowrap shadow-lg border border-white/20"
                      role="tooltip"
                    >
                      <span className="text-emerald-300 font-semibold">
                        +{formatCurrency(d.income, currency, lang)}
                      </span>{' '}
                      /{' '}
                      <span className="text-rose-300 font-semibold">
                        -{formatCurrency(d.expense, currency, lang)}
                      </span>
                    </div>
                  )}

                  {/* Pair of bars */}
                  <div className="flex items-end gap-1.5 w-full justify-center">
                    <div
                      style={{ height: `${Math.max(4, incomeHeight)}px` }}
                      className="w-4 sm:w-5 bg-gradient-to-t from-[#0b1d45] to-blue-600 rounded-t-md transition-all group-hover:brightness-110 shadow-xs"
                      title={`${t.incomeLabel}: ${formatCurrency(d.income, currency, lang)}`}
                    />
                    <div
                      style={{ height: `${Math.max(4, expenseHeight)}px` }}
                      className="w-4 sm:w-5 bg-gradient-to-t from-rose-600 to-rose-400 rounded-t-md transition-all group-hover:brightness-110 shadow-xs"
                      title={`${t.expenseLabel}: ${formatCurrency(d.expense, currency, lang)}`}
                    />
                  </div>

                  <span
                    className={`text-[11px] font-semibold mt-2 truncate max-w-full ${
                      isSelectedMonth ? 'text-[#0b1d45] font-bold' : 'text-slate-600'
                    }`}
                  >
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-between mt-3 text-xs text-slate-500 flex-wrap gap-2">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-tr from-[#0b1d45] to-blue-600" aria-hidden="true" />
                <span className="text-[#0b1d45] font-medium">{t.incomeLabel}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-tr from-rose-600 to-rose-400" aria-hidden="true" />
                <span className="text-[#0b1d45] font-medium">{t.expenseLabel}</span>
              </span>
            </div>
            <span className="text-[11px] text-slate-500">{t.clickMonthToFilter}</span>
          </div>
        </div>
      )}
    </div>
  );
}
