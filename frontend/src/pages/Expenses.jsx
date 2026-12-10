import { useEffect, useState } from 'react';
import { Pencil, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  EXPENSE_CATEGORIES,
  formatDateShort,
  formatMoney,
  toDateInputValue,
} from '../utils/format';

export default function Expenses() {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [aiHint, setAiHint] = useState('');
  const [form, setForm] = useState({
    title: '',
    amount: '',
    category: 'Food',
    paymentType: 'UPI',
    date: toDateInputValue(),
    description: '',
  });

  const load = () => api.getExpenses().then(setItems);
  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setAiHint('');
    setForm({
      title: '',
      amount: '',
      category: 'Food',
      paymentType: 'UPI',
      date: toDateInputValue(),
      description: '',
    });
  };

  const handleAutoCategorize = async () => {
    const query = `${form.title} ${form.description}`.trim();
    if (!query) return;
    const res = await api.categorize(query);
    if (res?.category) {
      setForm((prev) => ({ ...prev, category: res.category }));
      setAiHint(`AI suggested "${res.category}" (${Math.round((res.confidence || 0.8) * 100)}% confidence)`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.updateExpense(editingId, form);
    } else {
      await api.addExpense(form);
    }
    resetForm();
    load();
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setAiHint('');
    setForm({
      title: item.title,
      amount: item.amount,
      category: item.category,
      paymentType: item.paymentType || 'UPI',
      date: toDateInputValue(item.date),
      description: item.description || '',
    });
  };

  const handleDelete = async (id) => {
    await api.deleteExpense(id);
    load();
  };

  const filtered = items.filter((item) => {
    const matchCat = filterCat === 'All' || item.category === filterCat;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      (item.description || '').toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const total = filtered.reduce((s, i) => s + Number(i.amount || 0), 0);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Expense Management</h1>
            <p className="text-sm text-slate-500">
              Log daily spending and let AI detect categories automatically.
            </p>
          </div>
          <div className="glass-card px-4 py-2.5 text-sm">
            <span className="text-slate-500">Filtered Total: </span>
            <span className="font-bold text-rose-600">{formatMoney(total, currency)}</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <form onSubmit={handleSubmit} className="glass-card p-5 space-y-4 h-fit">
            <h2 className="text-base font-bold">
              {editingId ? 'Edit Expense' : 'Record New Expense'}
            </h2>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold">Expense Title</label>
                <button
                  type="button"
                  onClick={handleAutoCategorize}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-600 hover:underline"
                >
                  <Sparkles className="h-3 w-3" /> Auto-Categorize
                </button>
              </div>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Bought fresh vegetables"
                className="input-field"
              />
              {aiHint && <p className="mt-1 text-[11px] text-violet-600 font-medium">{aiHint}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Amount</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  placeholder="450"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="input-field"
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Payment Type</label>
                <select
                  value={form.paymentType}
                  onChange={(e) => setForm({ ...form, paymentType: e.target.value })}
                  className="input-field"
                >
                  {['UPI', 'Card', 'Cash', 'NetBanking'].map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Description</label>
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Optional note"
                className="input-field"
              />
            </div>

            <div className="flex gap-2">
              <button type="submit" className="btn-primary flex-1">
                <Plus className="h-4 w-4" />
                {editingId ? 'Save Expense' : 'Add Expense'}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm} className="btn-secondary">
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-2 glass-card p-5 space-y-4">
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search expenses..."
                  className="input-field pl-10"
                />
              </div>
              <select
                value={filterCat}
                onChange={(e) => setFilterCat(e.target.value)}
                className="input-field w-auto"
              >
                <option value="All">All Categories</option>
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length ? (
                filtered.map((item) => (
                  <div key={item._id} className="py-3.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">{item.title}</p>
                      <p className="text-xs text-slate-500">
                        {item.category} • {item.paymentType || 'UPI'} • {formatDateShort(item.date)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        -{formatMoney(item.amount, currency)}
                      </span>
                      <button
                        onClick={() => handleEdit(item)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-violet-600 hover:bg-violet-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="py-10 text-center text-sm text-slate-400">
                  No expenses match your filter.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
