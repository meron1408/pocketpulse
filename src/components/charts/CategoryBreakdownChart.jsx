import React, { useState, useMemo } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { getCategoryById } from '../../constants/categories';
import { formatCurrency, roundDecimal } from '../../utils/finance';
import { Table, PieChart, Info } from 'lucide-react';

export default function CategoryBreakdownChart() {
  const { categorySpendingMap, currency, lang, t } = useFinance();
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const [showTableAlternative, setShowTableAlternative] = useState(false);

  // Prepare sorted slice data
  const { slices, totalSpent } = useMemo(() => {
    const rawItems = Object.entries(categorySpendingMap)
      .map(([catId, amount]) => {
        const cat = getCategoryById(catId, lang);
        return {
          id: catId,
          label: cat.label,
          amount: roundDecimal(amount),
          color: cat.color,
          icon: cat.icon,
        };
      })
      .filter((item) => item.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    const total = roundDecimal(rawItems.reduce((acc, item) => acc + item.amount, 0));

    const computedSlices = rawItems.map((item, index) => {
  const percentage = total > 0 ? (item.amount / total) * 100 : 0;
  const angle = (percentage / 100) * 2 * Math.PI;

  const startAngle =
    -Math.PI / 2 +
    rawItems
      .slice(0, index)
      .reduce(
        (sum, previousItem) =>
          sum + (total > 0 ? (previousItem.amount / total) * 2 * Math.PI : 0),
        0
      );

  const endAngle = startAngle + angle;

  return {
    ...item,
    percentage,
    startAngle,
    endAngle,
  };
});

    return { slices: computedSlices, totalSpent: total };
  }, [categorySpendingMap, lang]);

  const size = 260;
  const center = size / 2;
  const outerRadius = 100;
  const innerRadius = 66;

  const activeItem = hoveredCategory
    ? slices.find((s) => s.id === hoveredCategory)
    : slices[0] || null;

  return (
    <div className="glass-card rounded-3xl p-6 flex flex-col h-full">
      {/* Header with Table View Toggle */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-[#0b1d45] flex items-center gap-2">
            <div className="p-1.5 bg-blue-950/5 text-[#0b1d45] rounded-xl border border-blue-900/15 shadow-xs">
              <PieChart className="w-4 h-4" aria-hidden="true" />
            </div>
            <span>{t.spendingByCategory}</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{t.categoryChartDesc}</p>
        </div>

        <button
          id="toggle-table-chart-btn"
          type="button"
          onClick={() => setShowTableAlternative((prev) => !prev)}
          className="glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0b1d45] hover:bg-blue-950/5 rounded-xl transition-all focus-visible:ring-2 focus-visible:ring-[#1e3a8a]"
          aria-label={showTableAlternative ? t.showChart : t.tableView}
        >
          <Table className="w-3.5 h-3.5 text-[#1e3a8a]" aria-hidden="true" />
          <span>{showTableAlternative ? t.showChart : t.tableView}</span>
        </button>
      </div>

      {totalSpent === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-blue-950/[0.03] backdrop-blur-xs rounded-2xl border border-blue-900/10">
          <div className="w-12 h-12 rounded-2xl bg-[#0b1d45]/10 border border-blue-900/20 text-[#0b1d45] flex items-center justify-center mb-3 shadow-xs">
            <Info className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-[#0b1d45]">{t.noExpensesYet}</p>
          <p className="text-xs text-slate-500 mt-1 max-w-xs">{t.noExpensesDesc}</p>
        </div>
      ) : showTableAlternative ? (
        /* Accessible Table Alternative */
        <div className="flex-1 overflow-x-auto rounded-2xl border border-blue-900/15 bg-white/80">
          <table
            className="w-full text-left text-xs text-slate-700 border-collapse"
            aria-label={t.spendingByCategory}
          >
            <thead>
              <tr className="border-b border-[#0b1d45] bg-[#0b1d45] text-white font-bold uppercase tracking-wider">
                <th scope="col" className="py-2.5 px-3">
                  {t.categoryCol}
                </th>
                <th scope="col" className="py-2.5 px-3 text-right">
                  {t.amountCol}
                </th>
                <th scope="col" className="py-2.5 px-3 text-right">
                  {t.percentCol}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-900/10">
              {slices.map((slice) => (
                <tr key={slice.id} className="hover:bg-blue-950/[0.04] transition-colors">
                  <td className="py-2.5 px-3 font-medium text-[#0b1d45] flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: slice.color }}
                      aria-hidden="true"
                    />
                    <span>{slice.label}</span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold font-tech text-[#0b1d45]">
                    {formatCurrency(slice.amount, currency, lang)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-tech text-slate-600">
                    {slice.percentage.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-blue-900/20 font-bold text-[#0b1d45] bg-blue-950/5">
                <td className="py-2.5 px-3">{t.totalSpending}</td>
                <td className="py-2.5 px-3 text-right font-tech text-[#1e3a8a]">
                  {formatCurrency(totalSpent, currency, lang)}
                </td>
                <td className="py-2.5 px-3 text-right font-tech">100.0%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        /* Interactive SVG Donut Chart */
        <div className="flex-1 flex flex-col md:flex-row items-center gap-6">
          <div className="relative w-[240px] h-[240px] shrink-0 flex items-center justify-center">
            <svg
              viewBox={`0 0 ${size} ${size}`}
              className="w-full h-full transform transition-transform"
              role="img"
              aria-label={`${t.spendingByCategory}: ${formatCurrency(totalSpent, currency, lang)}`}
            >
              {slices.map((slice) => {
                const isHovered = hoveredCategory === slice.id;
                const rOuter = isHovered ? outerRadius + 4 : outerRadius;
                const rInner = isHovered ? innerRadius - 2 : innerRadius;

                if (slices.length === 1) {
                  return (
                    <circle
                      key={slice.id}
                      cx={center}
                      cy={center}
                      r={(rOuter + rInner) / 2}
                      stroke={slice.color}
                      strokeWidth={rOuter - rInner}
                      fill="none"
                      className="cursor-pointer transition-all duration-200"
                      tabIndex={0}
                      role="button"
                      aria-label={`${slice.label}: ${formatCurrency(slice.amount, currency, lang)} (100%)`}
                      onMouseEnter={() => setHoveredCategory(slice.id)}
                      onFocus={() => setHoveredCategory(slice.id)}
                      onMouseLeave={() => setHoveredCategory(null)}
                      onBlur={() => setHoveredCategory(null)}
                    />
                  );
                }

                const x1 = center + rOuter * Math.cos(slice.startAngle);
                const y1 = center + rOuter * Math.sin(slice.startAngle);
                const x2 = center + rOuter * Math.cos(slice.endAngle);
                const y2 = center + rOuter * Math.sin(slice.endAngle);

                const x3 = center + rInner * Math.cos(slice.endAngle);
                const y3 = center + rInner * Math.sin(slice.endAngle);
                const x4 = center + rInner * Math.cos(slice.startAngle);
                const y4 = center + rInner * Math.sin(slice.startAngle);

                const largeArcFlag = slice.endAngle - slice.startAngle > Math.PI ? 1 : 0;

                const pathData = [
                  `M ${x1} ${y1}`,
                  `A ${rOuter} ${rOuter} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                  `L ${x3} ${y3}`,
                  `A ${rInner} ${rInner} 0 ${largeArcFlag} 0 ${x4} ${y4}`,
                  'Z',
                ].join(' ');

                return (
                  <path
                    key={slice.id}
                    d={pathData}
                    fill={slice.color}
                    className={`cursor-pointer transition-all duration-150 outline-none ${
                      isHovered ? 'filter drop-shadow-md brightness-110' : 'opacity-90 hover:opacity-100'
                    }`}
                    tabIndex={0}
                    role="button"
                    aria-label={`${slice.label}: ${formatCurrency(slice.amount, currency, lang)} (${slice.percentage.toFixed(1)}%)`}
                    onMouseEnter={() => setHoveredCategory(slice.id)}
                    onFocus={() => setHoveredCategory(slice.id)}
                    onMouseLeave={() => setHoveredCategory(null)}
                    onBlur={() => setHoveredCategory(null)}
                  />
                );
              })}
            </svg>

            {/* Donut Hole Content */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4"
              aria-hidden="true"
            >
              {activeItem ? (
                <>
                  <span className="text-[11px] font-semibold text-slate-500 truncate max-w-[120px]">
                    {activeItem.label}
                  </span>
                  <span className="text-base sm:text-lg font-bold font-tech text-[#0b1d45] mt-0.5">
                    {formatCurrency(activeItem.amount, currency, lang)}
                  </span>
                  <span
                    className="text-[10px] font-tech font-semibold px-2 py-0.5 rounded-full mt-1 border"
                    style={{
                      backgroundColor: `${activeItem.color}18`,
                      color: activeItem.color,
                      borderColor: `${activeItem.color}40`,
                    }}
                  >
                    {activeItem.percentage.toFixed(1)}%
                  </span>
                </>
              ) : (
                <>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-slate-500">
                    {t.totalSpending}
                  </span>
                  <span className="text-base font-bold font-tech text-[#0b1d45] mt-0.5">
                    {formatCurrency(totalSpent, currency, lang)}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Interactive Legend List */}
          <div className="flex-1 w-full max-h-[220px] overflow-y-auto pr-1 space-y-1.5 focus:outline-none">
            {slices.map((slice) => {
              const isSelected = hoveredCategory === slice.id;
              return (
                <button
                  key={slice.id}
                  type="button"
                  onMouseEnter={() => setHoveredCategory(slice.id)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  onFocus={() => setHoveredCategory(slice.id)}
                  onBlur={() => setHoveredCategory(null)}
                  className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-all text-xs border ${
                    isSelected
                      ? 'bg-[#0b1d45] text-white border-[#0b1d45] shadow-sm'
                      : 'border-transparent hover:bg-blue-950/5'
                  }`}
                  aria-label={`${slice.label}: ${formatCurrency(slice.amount, currency, lang)}, ${slice.percentage.toFixed(1)}%`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-3 h-3 rounded-full shrink-0 border border-white/50"
                      style={{ backgroundColor: slice.color }}
                      aria-hidden="true"
                    />
                    <span className={`font-medium truncate ${isSelected ? 'text-white' : 'text-slate-700'}`}>
                      {slice.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <span className={`font-semibold font-tech ${isSelected ? 'text-white' : 'text-[#0b1d45]'}`}>
                      {formatCurrency(slice.amount, currency, lang)}
                    </span>
                    <span className={`font-tech text-[10px] w-10 text-right ${isSelected ? 'text-blue-200' : 'text-slate-500'}`}>
                      {slice.percentage.toFixed(0)}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
