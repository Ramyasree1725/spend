import { useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { INCOME_CATEGORIES, formatDateShort, formatMoney, toDateInputValue } from '../utils/format';

export default function Income() {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    amount: '',
    category: 'Salary',
    date: toDateInputValue(),
    description: '',
  });

  const load = () => api.getIncomes().then(setItems);
  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({ title: '', amount: '', category: 'Salary', date: toDateInputValue(), description: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.updateIncome(editingId, form);
    } else {
      await api.addIncome(form);
    }
    resetForm();
    load();
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title,
      amount: item.amount,
      category: item.category,
      date: toDateInputValue(item.date),
      description: item.description || '',
    });
  };

  const handleDelete = async (id) => {
    await api.deleteIncome(id);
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
            <h1 className="text-2xl font-bold">Income Management</h1>
            <p className="text-sm text-slate-500">
              Keep track of salary, freelancing, and side earnings cleanly.
            </p>
          </div>
          <div className="glass-card px-4 py-2.5 text-sm">
            <span className="text-slate-500">Filtered Total: </span>
            <span className="font-bold text-emerald-600">{formatMoney(total, currency)}</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <form onSubmit={handleSubmit} className="glass-card p-5 space-y-4 h-fit">
            <h2 className="text-base font-bold">
              {editingId ? 'Edit Income Entry' : 'Add New Income'}
            </h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Source Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Monthly Salary"
                className="input-field"
              />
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
                  placeholder="25000"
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
                  {INCOME_CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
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
            <div>
              <label className="block text-xs font-semibold mb-1">Notes (optional)</label>
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Client or payroll note"
                className="input-field"
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary flex-1">
                <Plus className="h-4 w-4" />
                {editingId ? 'Save Changes' : 'Add Income'}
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
                  placeholder="Search income records..."
                  className="input-field pl-10"
                />
              </div>
              <select
                value={filterCat}
                onChange={(e) => setFilterCat(e.target.value)}
                className="input-field w-auto"
              >
                <option value="All">All Categories</option>
                {INCOME_CATEGORIES.map((c) => (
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
                        {item.category} • {formatDateShort(item.date)}
                        {item.description ? ` • ${item.description}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-emerald-600">
                        +{formatMoney(item.amount, currency)}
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
                  No matching income records found.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
