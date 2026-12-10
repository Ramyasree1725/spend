import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Search, X } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, formatDateShort, formatMoney } from '../utils/format';

export default function Transactions() {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('All');
  const [sortBy, setSortBy] = useState('latest');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    Promise.all([api.getIncomes(), api.getExpenses()]).then(([inc, exp]) => {
      const combined = [
        ...inc.map((i) => ({ ...i, txType: 'income' })),
        ...exp.map((e) => ({ ...e, txType: 'expense' })),
      ];
      setTransactions(combined);
    });
  }, []);

  const allCats = ['All', ...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])];

  const filtered = transactions
    .filter((t) => (typeFilter === 'all' ? true : t.txType === typeFilter))
    .filter((t) => (catFilter === 'All' ? true : t.category === catFilter))
    .filter((t) => {
      const q = search.toLowerCase();
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        String(t.amount).includes(q) ||
        (t.category || '').toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'amount-desc') return Number(b.amount) - Number(a.amount);
      if (sortBy === 'amount-asc') return Number(a.amount) - Number(b.amount);
      return new Date(b.date) - new Date(a.date);
    });

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Transaction History</h1>
          <p className="text-sm text-slate-500">
            Search by title or amount, filter by category, and inspect any entry.
          </p>
        </div>

        <div className="glass-card p-5 space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title or amount..."
                className="input-field pl-10"
              />
            </div>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-field">
              <option value="all">All Types</option>
              <option value="income">Income Only</option>
              <option value="expense">Expenses Only</option>
            </select>
            <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="input-field">
              {allCats.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input-field">
              <option value="latest">Latest First</option>
              <option value="amount-desc">Highest Amount</option>
              <option value="amount-asc">Lowest Amount</option>
            </select>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.length ? (
              filtered.map((tx) => (
                <button
                  key={`${tx.txType}-${tx._id}`}
                  onClick={() => setSelected(tx)}
                  className="w-full text-left py-3.5 px-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 flex items-center justify-between gap-3 transition"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                        tx.txType === 'income'
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-rose-50 text-rose-600'
                      }`}
                    >
                      {tx.txType === 'income' ? (
                        <ArrowUpRight className="h-4 w-4" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{tx.title}</p>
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
                </button>
              ))
            ) : (
              <p className="py-10 text-center text-sm text-slate-400">No transactions found.</p>
            )}
          </div>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="glass-card max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Transaction Details</h3>
              <button onClick={() => setSelected(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <p><span className="text-slate-500">Title:</span> <strong>{selected.title}</strong></p>
              <p><span className="text-slate-500">Type:</span> {selected.txType}</p>
              <p><span className="text-slate-500">Category:</span> {selected.category}</p>
              <p><span className="text-slate-500">Amount:</span> {formatMoney(selected.amount, currency)}</p>
              <p><span className="text-slate-500">Date:</span> {formatDateShort(selected.date)}</p>
              {selected.paymentType && <p><span className="text-slate-500">Method:</span> {selected.paymentType}</p>}
              {selected.description && <p><span className="text-slate-500">Note:</span> {selected.description}</p>}
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
