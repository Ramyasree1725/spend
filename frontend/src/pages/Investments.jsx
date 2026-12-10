import { useEffect, useState } from 'react';
import { Plus, Trash2, TrendingUp } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { http, isDemoMode } from '../services/api';
import { formatMoney } from '../utils/format';

const DEMO_INV_KEY = 'smartspend_demo_investments_v1';

const projectSip = (monthlySip, annualRate, years) => {
  const p = Number(monthlySip || 0);
  const r = Number(annualRate || 0) / 12 / 100;
  const n = Math.max(1, Number(years || 1) * 12);
  if (p <= 0) return 0;
  if (r === 0) return Math.round(p * n);
  return Math.round(p * ((Math.pow(1 + r, n) - 1) / r) * (1 + r));
};

export default function Investments() {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    name: '',
    type: 'SIP',
    investedAmount: '',
    currentValue: '',
    monthlySip: '2000',
  });

  const load = async () => {
    if (isDemoMode()) {
      const saved = localStorage.getItem(DEMO_INV_KEY);
      if (saved) setItems(JSON.parse(saved));
      else {
        const seed = [
          { _id: 'inv1', name: 'Nifty 50 Index SIP', type: 'SIP', investedAmount: 48000, currentValue: 55200, monthlySip: 4000 },
          { _id: 'inv2', name: 'Emergency Fixed Deposit', type: 'Fixed Deposit', investedAmount: 30000, currentValue: 32100, monthlySip: 0 },
        ];
        localStorage.setItem(DEMO_INV_KEY, JSON.stringify(seed));
        setItems(seed);
      }
      return;
    }
    const { data } = await http.get('/investments');
    setItems(data.items || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (isDemoMode()) {
      const next = [
        {
          _id: Date.now().toString(36),
          ...form,
          investedAmount: Number(form.investedAmount),
          currentValue: Number(form.currentValue),
          monthlySip: Number(form.monthlySip || 0),
        },
        ...items,
      ];
      localStorage.setItem(DEMO_INV_KEY, JSON.stringify(next));
      setItems(next);
    } else {
      await http.post('/investments', form);
      load();
    }
    setForm({ name: '', type: 'SIP', investedAmount: '', currentValue: '', monthlySip: '2000' });
  };

  const handleDelete = async (id) => {
    if (isDemoMode()) {
      const next = items.filter((i) => i._id !== id);
      localStorage.setItem(DEMO_INV_KEY, JSON.stringify(next));
      setItems(next);
    } else {
      await http.delete(`/investments/${id}`);
      load();
    }
  };

  const totalInvested = items.reduce((s, i) => s + Number(i.investedAmount || 0), 0);
  const totalCurrent = items.reduce((s, i) => s + Number(i.currentValue || 0), 0);
  const totalSip = items.reduce((s, i) => s + Number(i.monthlySip || 0), 0);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Investments & SIP Portfolio</h1>
          <p className="text-sm text-slate-500">
            Track SIPs, mutual funds, fixed deposits, and long-term compounding projections.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="glass-card p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Total Invested</p>
            <p className="mt-2 text-2xl font-bold">{formatMoney(totalInvested, currency)}</p>
          </div>
          <div className="glass-card p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Current Value</p>
            <p className="mt-2 text-2xl font-bold text-emerald-600">{formatMoney(totalCurrent, currency)}</p>
          </div>
          <div className="glass-card p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">10-Yr SIP Projection (12% p.a.)</p>
            <p className="mt-2 text-2xl font-bold text-violet-600">
              {formatMoney(projectSip(totalSip, 12, 10), currency)}
            </p>
            <p className="text-xs text-slate-500 mt-1">Monthly SIP: {formatMoney(totalSip, currency)}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <form onSubmit={handleAdd} className="glass-card p-5 space-y-4 h-fit">
            <h2 className="text-base font-bold">Add Investment</h2>
            <input
              required
              placeholder="Fund / Asset Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
            />
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="input-field"
            >
              {['SIP', 'Mutual Fund', 'Fixed Deposit', 'Stocks', 'PPF', 'Gold', 'Other'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min="0"
                required
                placeholder="Invested"
                value={form.investedAmount}
                onChange={(e) => setForm({ ...form, investedAmount: e.target.value })}
                className="input-field"
              />
              <input
                type="number"
                min="0"
                required
                placeholder="Current Value"
                value={form.currentValue}
                onChange={(e) => setForm({ ...form, currentValue: e.target.value })}
                className="input-field"
              />
            </div>
            <input
              type="number"
              min="0"
              placeholder="Monthly SIP (optional)"
              value={form.monthlySip}
              onChange={(e) => setForm({ ...form, monthlySip: e.target.value })}
              className="input-field"
            />
            <button type="submit" className="btn-primary w-full">
              <Plus className="h-4 w-4" /> Save Investment
            </button>
          </form>

          <div className="lg:col-span-2 glass-card p-5 divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((item) => {
              const gain = Number(item.currentValue) - Number(item.investedAmount);
              return (
                <div key={item._id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                      <TrendingUp className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {item.type} • Invested {formatMoney(item.investedAmount, currency)}
                        {item.monthlySip > 0 ? ` • SIP ${formatMoney(item.monthlySip, currency)}/mo` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-bold">{formatMoney(item.currentValue, currency)}</p>
                      <p className={`text-xs font-semibold ${gain >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {gain >= 0 ? '+' : ''}
                        {formatMoney(gain, currency)}
                      </p>
                    </div>
                    <button onClick={() => handleDelete(item._id)} className="p-1.5 text-slate-400 hover:text-rose-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
