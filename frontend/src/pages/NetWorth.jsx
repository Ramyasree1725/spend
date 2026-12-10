import { useEffect, useState } from 'react';
import { Plus, Scale, Trash2 } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { http, isDemoMode } from '../services/api';
import { formatMoney } from '../utils/format';

const DEMO_NW_KEY = 'smartspend_demo_networth_v1';

export default function NetWorth() {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: '', kind: 'asset', category: 'Bank', amount: '' });

  const load = async () => {
    if (isDemoMode()) {
      const raw = localStorage.getItem(DEMO_NW_KEY);
      if (raw) setItems(JSON.parse(raw));
      else {
        const seed = [
          { _id: 'nw1', title: 'Savings Bank Balance', kind: 'asset', category: 'Bank', amount: 85000 },
          { _id: 'nw2', title: 'Mutual Funds & SIPs', kind: 'asset', category: 'Investments', amount: 55200 },
          { _id: 'nw3', title: 'Laptop EMI Remaining', kind: 'liability', category: 'Loan', amount: 28000 },
        ];
        localStorage.setItem(DEMO_NW_KEY, JSON.stringify(seed));
        setItems(seed);
      }
      return;
    }
    const { data } = await http.get('/net-worth');
    setItems(data.items || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (isDemoMode()) {
      const next = [
        { _id: Date.now().toString(36), ...form, amount: Number(form.amount) },
        ...items,
      ];
      localStorage.setItem(DEMO_NW_KEY, JSON.stringify(next));
      setItems(next);
    } else {
      await http.post('/net-worth', form);
      load();
    }
    setForm({ title: '', kind: 'asset', category: 'Bank', amount: '' });
  };

  const handleDelete = async (id) => {
    if (isDemoMode()) {
      const next = items.filter((i) => i._id !== id);
      localStorage.setItem(DEMO_NW_KEY, JSON.stringify(next));
      setItems(next);
    } else {
      await http.delete(`/net-worth/${id}`);
      load();
    }
  };

  const assets = items.filter((i) => i.kind === 'asset').reduce((s, i) => s + Number(i.amount), 0);
  const liabilities = items.filter((i) => i.kind === 'liability').reduce((s, i) => s + Number(i.amount), 0);
  const netWorth = assets - liabilities;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Net Worth Tracker</h1>
          <p className="text-sm text-slate-500">
            Balance what you own (assets) against what you owe (liabilities).
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="glass-card p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Total Assets</p>
            <p className="mt-2 text-2xl font-bold text-emerald-600">{formatMoney(assets, currency)}</p>
          </div>
          <div className="glass-card p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Total Liabilities</p>
            <p className="mt-2 text-2xl font-bold text-rose-600">{formatMoney(liabilities, currency)}</p>
          </div>
          <div className="glass-card p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Net Worth</p>
            <p className="mt-2 text-2xl font-bold text-violet-600">{formatMoney(netWorth, currency)}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <form onSubmit={handleAdd} className="glass-card p-5 space-y-4 h-fit">
            <h2 className="text-base font-bold">Add Asset or Liability</h2>
            <input
              required
              placeholder="Item Name"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={form.kind}
                onChange={(e) => setForm({ ...form, kind: e.target.value })}
                className="input-field"
              >
                <option value="asset">Asset (+)</option>
                <option value="liability">Liability (-)</option>
              </select>
              <input
                placeholder="Category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              />
            </div>
            <input
              type="number"
              min="0"
              required
              placeholder="Amount"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="input-field"
            />
            <button type="submit" className="btn-primary w-full">
              <Plus className="h-4 w-4" /> Save Item
            </button>
          </form>

          <div className="lg:col-span-2 glass-card p-5 divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((item) => (
              <div key={item._id} className="py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                      item.kind === 'asset' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                    }`}
                  >
                    <Scale className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{item.title}</p>
                    <p className="text-xs text-slate-500">
                      {item.kind.toUpperCase()} • {item.category}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-sm font-bold ${
                      item.kind === 'asset' ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {item.kind === 'asset' ? '+' : '-'}
                    {formatMoney(item.amount, currency)}
                  </span>
                  <button onClick={() => handleDelete(item._id)} className="p-1.5 text-slate-400 hover:text-rose-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
