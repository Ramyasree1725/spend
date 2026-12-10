import { useEffect, useState } from 'react';
import { Plus, Target, Trash2 } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatDateShort, formatMoney, toDateInputValue } from '../utils/format';

export default function Savings() {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';
  const [goals, setGoals] = useState([]);
  const [form, setForm] = useState({
    title: '',
    targetAmount: '',
    savedAmount: '0',
    targetDate: toDateInputValue(new Date(Date.now() + 90 * 86400000)),
    category: 'Personal',
  });

  const load = () => api.getGoals().then(setGoals);
  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.addGoal(form);
    setForm({
      title: '',
      targetAmount: '',
      savedAmount: '0',
      targetDate: toDateInputValue(new Date(Date.now() + 90 * 86400000)),
      category: 'Personal',
    });
    load();
  };

  const contribute = async (goal, delta) => {
    const nextSaved = Math.min(Number(goal.targetAmount), Number(goal.savedAmount || 0) + delta);
    await api.updateGoal(goal._id, { savedAmount: nextSaved });
    load();
  };

  const handleDelete = async (id) => {
    await api.deleteGoal(id);
    load();
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Savings Goals</h1>
          <p className="text-sm text-slate-500">
            Turn big milestones — like a new laptop or emergency fund — into steady small steps.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <form onSubmit={handleAdd} className="glass-card p-5 space-y-4 h-fit">
            <h2 className="text-base font-bold">Create Savings Goal</h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Goal Name</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Laptop Upgrade"
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Target Amount</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.targetAmount}
                  onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
                  placeholder="50000"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Saved So Far</label>
                <input
                  type="number"
                  min="0"
                  value={form.savedAmount}
                  onChange={(e) => setForm({ ...form, savedAmount: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Target Date</label>
              <input
                type="date"
                required
                value={form.targetDate}
                onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                className="input-field"
              />
            </div>
            <button type="submit" className="btn-primary w-full">
              <Plus className="h-4 w-4" /> Add Goal
            </button>
          </form>

          <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4">
            {goals.map((g) => {
              const pct = Math.min(100, Math.round((g.savedAmount / Math.max(g.targetAmount, 1)) * 100));
              const remaining = Math.max(0, g.targetAmount - g.savedAmount);
              return (
                <div key={g._id} className="glass-card p-5 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Target className="h-5 w-5 text-violet-600" />
                        <h3 className="font-bold text-base">{g.title}</h3>
                      </div>
                      <button
                        onClick={() => handleDelete(g._id)}
                        className="p-1 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Target Date: {formatDateShort(g.targetDate)}
                    </p>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-medium mb-1.5">
                      <span>Saved: {formatMoney(g.savedAmount, currency)}</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-600 to-emerald-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      Remaining: <strong>{formatMoney(remaining, currency)}</strong> of{' '}
                      {formatMoney(g.targetAmount, currency)}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => contribute(g, 1000)}
                      className="btn-secondary flex-1 text-xs py-2"
                    >
                      + {formatMoney(1000, currency)}
                    </button>
                    <button
                      onClick={() => contribute(g, 5000)}
                      className="btn-primary flex-1 text-xs py-2"
                    >
                      + {formatMoney(5000, currency)}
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
