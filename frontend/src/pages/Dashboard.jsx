import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowUpRight,
  Brain,
  HeartPulse,
  PiggyBank,
  Plus,
  Receipt,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import AppLayout from '../components/AppLayout';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { CATEGORY_COLORS, formatDateShort, formatMoney } from '../utils/format';

export default function Dashboard() {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getDashboard()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <AppLayout>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card h-32 animate-pulse bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      </AppLayout>
    );
  }

  const { summary, budget, recentTransactions, analysis, upcomingBills } = data;
  const budgetUsedPct =
    summary.monthlyBudget > 0
      ? Math.min(100, Math.round((summary.monthlyExpense / summary.monthlyBudget) * 100))
      : 0;

  // Educational Financial Health Overview (not a credit score)
  const savingsRatio =
    summary.totalIncome > 0
      ? Math.max(0, Math.round(((summary.totalIncome - summary.totalExpenses) / summary.totalIncome) * 100))
      : 0;
  const healthScore = Math.min(
    98,
    Math.max(35, Math.round(savingsRatio * 1.1 + (budgetUsedPct <= 85 ? 35 : 15)))
  );

  const comparisonData = [
    { name: 'This Month', Income: summary.monthlyIncome, Expenses: summary.monthlyExpense },
    { name: 'All-Time', Income: summary.totalIncome, Expenses: summary.totalExpenses },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Quick Actions Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Financial Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Track your cashflow, monthly budget pace, and AI insights at a glance.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/income" className="btn-secondary text-xs">
              <Plus className="h-3.5 w-3.5" /> Add Income
            </Link>
            <Link to="/expenses" className="btn-primary text-xs">
              <Plus className="h-3.5 w-3.5" /> Log Expense
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Income"
            value={formatMoney(summary.totalIncome, currency)}
            subtitle={`This month: ${formatMoney(summary.monthlyIncome, currency)}`}
            icon={TrendingUp}
            accent="emerald"
          />
          <StatCard
            title="Total Expenses"
            value={formatMoney(summary.totalExpenses, currency)}
            subtitle={`This month: ${formatMoney(summary.monthlyExpense, currency)}`}
            icon={Receipt}
            accent="rose"
          />
          <StatCard
            title="Available Balance"
            value={formatMoney(summary.availableBalance, currency)}
            subtitle="Income minus expenses"
            icon={Wallet}
            accent="blue"
          />
          <StatCard
            title="Total Savings"
            value={formatMoney(summary.totalSavings, currency)}
            subtitle="Across active goals"
            icon={PiggyBank}
            accent="violet"
          />
        </div>

        {/* Budget Progress + AI Insight + Educational Health */}
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="glass-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Monthly Budget</h2>
              <Link to="/budgets" className="text-xs font-semibold text-violet-600 hover:underline">
                Manage
              </Link>
            </div>
            {summary.monthlyBudget > 0 ? (
              <>
                <div className="mt-4 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-slate-900 dark:text-white">
                    {formatMoney(summary.monthlyExpense, currency)}
                  </span>
                  <span className="text-xs text-slate-500">
                    of {formatMoney(summary.monthlyBudget, currency)}
                  </span>
                </div>
                <div className="mt-3 h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      budgetUsedPct >= 95
                        ? 'bg-rose-500'
                        : budgetUsedPct >= 80
                        ? 'bg-amber-500'
                        : 'bg-gradient-to-r from-violet-600 to-blue-600'
                    }`}
                    style={{ width: `${budgetUsedPct}%` }}
                  />
                </div>
                <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400">
                  {budgetUsedPct >= 100
                    ? 'You have reached your monthly budget limit.'
                    : `You’ve used ${budgetUsedPct}% of this month’s plan (${budget?.categories?.length || 0} categories).`}
                </p>
              </>
            ) : (
              <p className="mt-4 text-xs text-slate-500">
                No monthly budget set yet.{' '}
                <Link to="/budgets" className="text-violet-600 font-semibold">
                  Set one now
                </Link>
              </p>
            )}
          </div>

          <div className="glass-card p-5 bg-gradient-to-br from-violet-600/5 to-blue-600/5 border-violet-200/70 dark:border-violet-800/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-violet-600" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">SmartSpend AI Insight</h2>
              </div>
              <Link to="/ai-analyzer" className="text-xs font-semibold text-violet-600 hover:underline">
                Full Analysis
              </Link>
            </div>
            <p className="mt-3 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {analysis?.suggestions?.[0] ||
                'Your spending looks steady! Keep tracking daily transactions for deeper insights.'}
            </p>
            <div className="mt-4 flex items-center gap-2">
              <Link to="/ai-chat" className="btn-secondary text-xs py-1.5 px-3">
                <Sparkles className="h-3.5 w-3.5 text-violet-600" /> Ask AI Assistant
              </Link>
            </div>
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HeartPulse className="h-4 w-4 text-emerald-600" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Financial Health Overview
                </h2>
              </div>
              <span className="rounded-full bg-emerald-50 dark:bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                {healthScore}/100
              </span>
            </div>
            <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Net retention margin is around <strong>{savingsRatio}%</strong> with{' '}
              <strong>{upcomingBills.length}</strong> upcoming bill reminder(s).
            </p>
            <p className="mt-3 text-[11px] text-slate-400">
              Educational overview based on your logged entries — not a credit score or professional assessment.
            </p>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="glass-card p-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Spending by Category
            </h2>
            <div className="h-64 mt-3">
              {analysis?.categoryBreakdown?.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analysis.categoryBreakdown}
                      dataKey="amount"
                      nameKey="category"
                      innerRadius={55}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {analysis.categoryBreakdown.map((entry) => (
                        <Cell
                          key={entry.category}
                          fill={CATEGORY_COLORS[entry.category] || '#7C3AED'}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => formatMoney(val, currency)} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  Add expenses to visualize category breakdown
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-3 mt-2">
              {(analysis?.categoryBreakdown || []).slice(0, 6).map((c) => (
                <div key={c.category} className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: CATEGORY_COLORS[c.category] || '#7C3AED' }}
                  />
                  <span>{c.category} ({c.share}%)</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Income vs Expenses
            </h2>
            <div className="h-72 mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(val) => formatMoney(val, currency)} />
                  <Bar dataKey="Income" fill="#10B981" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="Expenses" fill="#7C3AED" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Recent Activity</h2>
            <Link to="/transactions" className="text-xs font-semibold text-violet-600 hover:underline">
              View All Transactions
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentTransactions.length ? (
              recentTransactions.map((tx) => (
                <div key={tx._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                        tx.txType === 'income'
                          ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15'
                          : 'bg-rose-50 text-rose-600 dark:bg-rose-500/15'
                      }`}
                    >
                      {tx.txType === 'income' ? (
                        <ArrowUpRight className="h-4 w-4" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{tx.title}</p>
                      <p className="text-xs text-slate-500">
                        {tx.category} • {formatDateShort(tx.date)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-bold ${
                      tx.txType === 'income' ? 'text-emerald-600' : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {tx.txType === 'income' ? '+' : '-'}
                    {formatMoney(tx.amount, currency)}
                  </span>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-slate-500">
                No transactions yet. Add your first income or expense!
              </p>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
