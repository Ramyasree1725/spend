import { useEffect, useState } from 'react';
import { Activity, Plus, ShieldCheck, Trash2, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import AppLayout from '../components/AppLayout';
import StatCard from '../components/StatCard';
import { api } from '../services/api';
import { formatMoney } from '../utils/format';

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [newCat, setNewCat] = useState('');

  const loadAll = async () => {
    const [s, u, c, f] = await Promise.all([
      api.getAdminStats(),
      api.getAdminUsers(),
      api.getCategories(),
      api.getAdminFeedback(),
    ]);
    setStats(s);
    setUsers(u);
    setCategories(c);
    setFeedback(f);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleUserActive = async (u) => {
    await api.updateAdminUser(u._id || u.id, { isActive: !u.isActive });
    loadAll();
  };

  const handleAddCat = async (e) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    await api.addCategory({ name: newCat.trim(), type: 'expense' });
    setNewCat('');
    loadAll();
  };

  const resolveTicket = async (item) => {
    await api.updateAdminFeedback(item._id, {
      status: 'resolved',
      adminReply: 'Reviewed and resolved by SmartSpend Admin.',
    });
    loadAll();
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Admin Control Panel</h1>
          <p className="text-sm text-slate-500">
            Monitor platform usage, manage users & categories, and resolve support tickets.
          </p>
        </div>

        {stats && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Registered Users" value={stats.totalUsers} icon={Users} accent="violet" />
            <StatCard title="Active Accounts" value={stats.activeUsers} icon={ShieldCheck} accent="emerald" />
            <StatCard title="Tracked Transactions" value={stats.totalTransactions} icon={Activity} accent="blue" />
            <StatCard
              title="Expense Volume"
              value={formatMoney(stats.totalVolume, 'INR')}
              subtitle={`${stats.openFeedback} open support ticket(s)`}
              accent="amber"
            />
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="glass-card p-5">
            <h2 className="text-base font-bold mb-3">Platform Category Usage</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.categoryUsage || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563EB" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card p-5 space-y-4">
            <h2 className="text-base font-bold">Expense Categories</h2>
            <form onSubmit={handleAddCat} className="flex gap-2">
              <input
                value={newCat}
                onChange={(e) => setNewCat(e.target.value)}
                placeholder="Add new category..."
                className="input-field"
              />
              <button type="submit" className="btn-primary shrink-0">
                <Plus className="h-4 w-4" /> Add
              </button>
            </form>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <span
                  key={c._id}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold"
                >
                  {c.name}
                  <button
                    onClick={() => api.deleteCategory(c._id).then(loadAll)}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="glass-card p-5 space-y-3">
            <h2 className="text-base font-bold">User Management</h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <div key={u._id || u.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <p className="font-semibold">{u.name}</p>
                    <p className="text-xs text-slate-500">
                      {u.email} • {u.role}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleUserActive(u)}
                    className={`rounded-xl px-3 py-1 text-xs font-semibold ${
                      u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {u.isActive ? 'Active' : 'Disabled'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-5 space-y-3">
            <h2 className="text-base font-bold">Support & Feedback Queue</h2>
            <div className="space-y-3">
              {feedback.map((f) => (
                <div key={f._id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{f.subject}</span>
                    <span className="uppercase font-semibold text-violet-600">{f.status}</span>
                  </div>
                  <p className="text-slate-500 mt-0.5">
                    From: {f.userId?.name || 'User'} ({f.userId?.email || ''})
                  </p>
                  <p className="mt-1.5 text-slate-700 dark:text-slate-300">{f.message}</p>
                  {f.status !== 'resolved' && (
                    <button
                      onClick={() => resolveTicket(f)}
                      className="mt-2 rounded-lg bg-violet-600 text-white px-3 py-1 text-[11px] font-semibold"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
