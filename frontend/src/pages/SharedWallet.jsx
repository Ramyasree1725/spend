import { useEffect, useState } from 'react';
import { Plus, Trash2, Users } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { http, isDemoMode } from '../services/api';
import { formatMoney } from '../utils/format';

const DEMO_WALLET_KEY = 'smartspend_demo_wallets_v1';

export default function SharedWallet() {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';
  const [wallets, setWallets] = useState([]);
  const [name, setName] = useState('');
  const [membersText, setMembersText] = useState('You, Rahul, Priya');
  const [expForm, setExpForm] = useState({ walletId: '', title: '', amount: '', paidBy: 'You' });

  const computeDemo = (w) => {
    const balances = {};
    w.members.forEach((m) => (balances[m] = 0));
    w.expenses.forEach((e) => {
      const share = Number(e.amount) / Math.max(w.members.length, 1);
      balances[e.paidBy] = (balances[e.paidBy] || 0) + Number(e.amount);
      w.members.forEach((m) => (balances[m] = (balances[m] || 0) - share));
    });
    return { ...w, balances };
  };

  const load = async () => {
    if (isDemoMode()) {
      const raw = localStorage.getItem(DEMO_WALLET_KEY);
      if (raw) {
        setWallets(JSON.parse(raw).map(computeDemo));
      } else {
        const seed = [
          {
            _id: 'w1',
            name: 'Apartment & Weekend Outings',
            members: ['You', 'Rahul', 'Priya'],
            expenses: [{ _id: 'we1', title: 'Dinner & Snacks', amount: 2400, paidBy: 'You' }],
          },
        ];
        localStorage.setItem(DEMO_WALLET_KEY, JSON.stringify(seed));
        setWallets(seed.map(computeDemo));
      }
      return;
    }
    const { data } = await http.get('/wallets');
    setWallets(data);
  };

  useEffect(() => {
    load();
  }, []);

  const createWallet = async (e) => {
    e.preventDefault();
    const members = membersText.split(',').map((s) => s.trim()).filter(Boolean);
    if (isDemoMode()) {
      const next = [{ _id: Date.now().toString(36), name, members, expenses: [] }, ...wallets];
      localStorage.setItem(DEMO_WALLET_KEY, JSON.stringify(next));
      setWallets(next.map(computeDemo));
    } else {
      await http.post('/wallets', { name, members });
      load();
    }
    setName('');
  };

  const addWalletExpense = async (e) => {
    e.preventDefault();
    const targetId = expForm.walletId || wallets[0]?._id;
    if (!targetId) return;
    if (isDemoMode()) {
      const next = wallets.map((w) =>
        w._id === targetId
          ? {
              ...w,
              expenses: [
                { _id: Date.now().toString(36), title: expForm.title, amount: Number(expForm.amount), paidBy: expForm.paidBy },
                ...w.expenses,
              ],
            }
          : w
      );
      localStorage.setItem(DEMO_WALLET_KEY, JSON.stringify(next));
      setWallets(next.map(computeDemo));
    } else {
      await http.post(`/wallets/${targetId}/expenses`, expForm);
      load();
    }
    setExpForm({ ...expForm, title: '', amount: '' });
  };

  const deleteWallet = async (id) => {
    if (isDemoMode()) {
      const next = wallets.filter((w) => w._id !== id);
      localStorage.setItem(DEMO_WALLET_KEY, JSON.stringify(next));
      setWallets(next.map(computeDemo));
    } else {
      await http.delete(`/wallets/${id}`);
      load();
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Shared & Family Wallets</h1>
          <p className="text-sm text-slate-500">
            Track group expenses for trips, roommates, or family budgets with automatic split balances.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="space-y-4">
            <form onSubmit={createWallet} className="glass-card p-5 space-y-3">
              <h2 className="text-base font-bold">Create Shared Wallet</h2>
              <input
                required
                placeholder="Wallet Name (e.g. Goa Trip)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
              />
              <input
                required
                placeholder="Members (comma separated)"
                value={membersText}
                onChange={(e) => setMembersText(e.target.value)}
                className="input-field"
              />
              <button type="submit" className="btn-primary w-full">
                <Plus className="h-4 w-4" /> Create Wallet
              </button>
            </form>

            {wallets.length > 0 && (
              <form onSubmit={addWalletExpense} className="glass-card p-5 space-y-3">
                <h2 className="text-base font-bold">Add Shared Expense</h2>
                <select
                  value={expForm.walletId || wallets[0]?._id}
                  onChange={(e) => setExpForm({ ...expForm, walletId: e.target.value })}
                  className="input-field"
                >
                  {wallets.map((w) => (
                    <option key={w._id} value={w._id}>
                      {w.name}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Expense Title"
                  value={expForm.title}
                  onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
                  className="input-field"
                />
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="Amount"
                  value={expForm.amount}
                  onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })}
                  className="input-field"
                />
                <input
                  required
                  placeholder="Paid By"
                  value={expForm.paidBy}
                  onChange={(e) => setExpForm({ ...expForm, paidBy: e.target.value })}
                  className="input-field"
                />
                <button type="submit" className="btn-secondary w-full">
                  Log Shared Expense
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-2 space-y-4">
            {wallets.map((w) => (
              <div key={w._id} className="glass-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Users className="h-5 w-5 text-violet-600" />
                    <h3 className="font-bold text-base">{w.name}</h3>
                  </div>
                  <button onClick={() => deleteWallet(w._id)} className="p-1.5 text-slate-400 hover:text-rose-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {Object.entries(w.balances || {}).map(([member, bal]) => (
                    <span
                      key={member}
                      className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                        bal >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {member}: {bal >= 0 ? '+' : ''}
                      {formatMoney(Math.round(bal), currency)}
                    </span>
                  ))}
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {w.expenses.map((ex) => (
                    <div key={ex._id} className="py-2.5 flex justify-between text-sm">
                      <span>
                        <strong>{ex.title}</strong>{' '}
                        <span className="text-xs text-slate-500">• Paid by {ex.paidBy}</span>
                      </span>
                      <strong>{formatMoney(ex.amount, currency)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
