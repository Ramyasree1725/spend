import { useEffect, useState } from 'react';
import { CalendarClock, CheckCircle2, Clock, Plus, Trash2 } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatDateShort, formatMoney, toDateInputValue } from '../utils/format';

export default function Bills() {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';
  const [bills, setBills] = useState([]);
  const [form, setForm] = useState({
    title: '',
    amount: '',
    category: 'Electricity',
    dueDate: toDateInputValue(new Date(Date.now() + 5 * 86400000)),
    recurring: true,
    status: 'upcoming',
  });

  const load = () => api.getBills().then(setBills);
  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.addBill(form);
    setForm({
      title: '',
      amount: '',
      category: 'Electricity',
      dueDate: toDateInputValue(new Date(Date.now() + 5 * 86400000)),
      recurring: true,
      status: 'upcoming',
    });
    load();
  };

  const toggleStatus = async (bill) => {
    const next = bill.status === 'paid' ? 'upcoming' : 'paid';
    await api.updateBill(bill._id, { status: next });
    load();
  };

  const handleDelete = async (id) => {
    await api.deleteBill(id);
    load();
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Bills & Subscription Tracker</h1>
          <p className="text-sm text-slate-500">
            Gentle reminders for electricity, broadband, mobile recharges, and subscriptions (reminder tracking only).
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <form onSubmit={handleAdd} className="glass-card p-5 space-y-4 h-fit">
            <h2 className="text-base font-bold">Add Bill Reminder</h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Bill / Subscription Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Home Fiber Internet"
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Amount</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  placeholder="999"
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
                  {['Electricity', 'Internet', 'Mobile Recharge', 'Subscription', 'Rent', 'Other'].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Due Date</label>
              <input
                type="date"
                required
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="input-field"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={form.recurring}
                onChange={(e) => setForm({ ...form, recurring: e.target.checked })}
              />
              Recurring monthly reminder
            </label>
            <button type="submit" className="btn-primary w-full">
              <Plus className="h-4 w-4" /> Save Reminder
            </button>
          </form>

          <div className="lg:col-span-2 glass-card p-5 divide-y divide-slate-100 dark:divide-slate-800">
            {bills.length ? (
              bills.map((bill) => (
                <div key={bill._id} className="py-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                        bill.status === 'paid'
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-amber-50 text-amber-600'
                      }`}
                    >
                      {bill.status === 'paid' ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <CalendarClock className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold">{bill.title}</p>
                      <p className="text-xs text-slate-500">
                        {bill.category} • Due {formatDateShort(bill.dueDate)}
                        {bill.recurring ? ' • Monthly' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold">{formatMoney(bill.amount, currency)}</span>
                    <button
                      onClick={() => toggleStatus(bill)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                        bill.status === 'paid'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-violet-100 text-violet-700 hover:bg-violet-200'
                      }`}
                    >
                      {bill.status === 'paid' ? 'Paid ✓' : (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> Mark Paid
                        </span>
                      )}
                    </button>
                    <button
                      onClick={() => handleDelete(bill._id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-10 text-center text-sm text-slate-400">No bills added yet.</p>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
