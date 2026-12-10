import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency } from '../../utils/finance';
import {
  Lightbulb,
  GraduationCap,
} from 'lucide-react';

export default function StudentTipsCard() {
  const { monthlySummary, categorySpendingMap, currency } = useFinance();

  const diningSpend = categorySpendingMap.dining || 0;
  const grocerySpend = categorySpendingMap.groceries || 0;
  const techSpend = categorySpendingMap.tech || 0;
  const { savingsRate, netBalance } = monthlySummary;

  // Generate dynamic personalized tips
  const tips = [];

  if (diningSpend > 0 && grocerySpend > 0 && diningSpend > grocerySpend) {
    tips.push({
      title: 'Dining vs. Groceries Alert',
      body: `You've spent ${formatCurrency(
        diningSpend,
        currency
      )} on dining/coffee compared to ${formatCurrency(
        grocerySpend,
        currency
      )} on groceries. Packing lunch 2 extra days a week typically saves students $120–$160/month!`,
      tag: 'Food Budget',
      tagColor: 'bg-amber-100 text-amber-800',
    });
  }

  if (techSpend >= 25) {
    tips.push({
      title: 'Maximize Student Tech Discounts',
      body: 'Take advantage of verified .edu perks: GitHub Student Developer Pack (free Copilot, domains, hosting), Spotify Student (50% off + Hulu), and Notion Plus for free.',
      tag: 'Discounts',
      tagColor: 'bg-indigo-100 text-indigo-800',
    });
  }

  if (savingsRate >= 20) {
    tips.push({
      title: 'Outstanding Savings Rate!',
      body: `You are saving ${savingsRate.toFixed(
        0
      )}% of your income this month. Parking your surplus in a High-Yield Savings Account (HYSA at 4–5% APY) lets your starter emergency fund grow effortlessly.`,
      tag: 'Wealth Building',
      tagColor: 'bg-emerald-100 text-emerald-800',
    });
  } else if (savingsRate < 0) {
    tips.push({
      title: 'Cash Flow Deficit Warning',
      body: `Expenses currently exceed income by ${formatCurrency(
        Math.abs(netBalance),
        currency
      )}. Check non-essential subscriptions or upcoming freelance tutoring gigs to balance this month.`,
      tag: 'Action Needed',
      tagColor: 'bg-rose-100 text-rose-800',
    });
  } else {
    tips.push({
      title: 'Starter Emergency Buffer',
      body: 'Aim for a baseline emergency cushion of $500–$1,000 for unexpected laptop repairs, lab supplies, or travel. Even saving $25/week gets you there in 5 months.',
      tag: 'Financial Safety',
      tagColor: 'bg-blue-100 text-blue-800',
    });
  }

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
            <Lightbulb className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Smart Financial Habits & Perks
            </h3>
            <p className="text-xs text-slate-500">
              Personalized suggestions for college & early career finance
            </p>
          </div>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full">
          <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
          Student Guide
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
        {tips.slice(0, 2).map((tip, idx) => (
          <div
            key={idx}
            className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-slate-300 transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-bold text-slate-900">{tip.title}</span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${tip.tagColor}`}>
                  {tip.tag}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{tip.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
