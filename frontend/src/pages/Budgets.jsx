import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Save } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { EXPENSE_CATEGORIES, formatMoney } from '../utils/format';

export default function Budgets() {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [totalBudget, setTotalBudget] = useState(20000);
  const [categories, setCategories] = useState(
    EXPENSE_CATEGORIES.map((name) => ({ name, limit: 2500 }))
  );
  const [expenses, setExpenses] = useState([]);
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    Promise.all([api.getBudgets(), api.getExpenses()]).then(([budgets, exps]) => {
      setExpenses(exps);
      const match = budgets.find((b) => b.month === month && b.year === year);
      if (match) {
        setTotalBudget(match.totalBudget);
        setCategories(
          EXPENSE_CATEGORIES.map((name) => {
            const found = match.categories.find((c) => c.name === name);
            return { name, limit: found ? found.limit : 0 };
          })
        );
      }
    });
  }, [month, year]);

  const monthExpenses = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() + 1 === month && d.getFullYear() === year;
  });

  const spentByCat = {};
  for (const e of monthExpenses) {
    spentByCat[e.category] = (spentByCat[e.category] || 0) + Number(e.amount || 0);
  }
  const totalSpent = monthExpenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const totalPct = totalBudget > 0 ? Math.min(100, Math.round((totalSpent / totalBudget) * 100)) : 0;

  const handleSave = async (e) => {
    e.preventDefault();
    await api.saveBudget({
      month,
      year,
      totalBudget: Number(totalBudget),
      categories: categories.filter((c) => Number(c.limit) > 0),
    });
    setSavedNotice('Monthly budget saved!');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Monthly Budget Planner</h1>
            <p className="text-sm text-slate-500">
              Set comfortable limits per category and watch your live progress.
            </p>
          </div>
          <div className="flex gap-2">
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="input-field w-auto"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  Month {m}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="input-field w-24"
            />
          </div>
        </div>

        {/* Overall Progress */}
        <div className="glass-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Overall Monthly Usage
              </p>
              <p className="mt-1 text-2xl font-bold">
                {formatMoney(totalSpent, currency)}{' '}
                <span className="text-sm font-normal text-slate-500">
                  of {formatMoney(totalBudget, currency)}
                </span>
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                totalPct >= 100
                  ? 'bg-rose-100 text-rose-700'
                  : totalPct >= 80
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {totalPct >= 80 ? (
                <AlertTriangle className="h-3.5 w-3.5" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              {totalPct}% used
            </span>
          </div>
          <div className="mt-4 h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                totalPct >= 100 ? 'bg-rose-500' : totalPct >= 80 ? 'bg-amber-500' : 'bg-violet-600'
              }`}
              style={{ width: `${totalPct}%` }}
            />
          </div>
        </div>

        <form onSubmit={handleSave} className="glass-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-xs w-full">
              <label className="block text-xs font-semibold mb-1">Total Monthly Budget</label>
              <input
                type="number"
                min="0"
                value={totalBudget}
                onChange={(e) => setTotalBudget(Number(e.target.value))}
                className="input-field"
              />
            </div>
            <button type="submit" className="btn-primary">
              <Save className="h-4 w-4" /> Save Budget Plan
            </button>
          </div>
          {savedNotice && <p className="text-xs font-semibold text-emerald-600">{savedNotice}</p>}

          <div className="grid sm:grid-cols-2 gap-4 pt-2">
            {categories.map((cat, idx) => {
              const spent = spentByCat[cat.name] || 0;
              const pct = cat.limit > 0 ? Math.min(100, Math.round((spent / cat.limit) * 100)) : 0;
              return (
                <div
                  key={cat.name}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold">{cat.name}</span>
                    <input
                      type="number"
                      min="0"
                      value={cat.limit}
                      onChange={(e) => {
                        const next = [...categories];
                        next[idx] = { ...cat, limit: Number(e.target.value) };
                        setCategories(next);
                      }}
                      className="input-field w-28 py-1.5 text-right text-xs"
                    />
                  </div>
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Spent: {formatMoney(spent, currency)}</span>
                    <span>{cat.limit > 0 ? `${pct}%` : 'No limit'}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 100 ? 'bg-rose-500' : pct >= 80 ? 'bg-amber-500' : 'bg-blue-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
