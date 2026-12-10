import { useState } from 'react';
import { Save, UserCircle } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [currency, setCurrency] = useState(user?.currency || 'INR');
  const [theme, setTheme] = useState(user?.theme || 'light');
  const [saved, setSaved] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await api.updateProfile({ name, currency, theme });
    refreshUser(res.user);
    setSaved('Profile preferences updated!');
    setTimeout(() => setSaved(''), 2500);
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Profile Management</h1>
          <p className="text-sm text-slate-500">Personalize your display name, currency, and theme.</p>
        </div>

        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-5">
          <div className="flex items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-white text-xl font-bold flex items-center justify-center">
              {(name || 'U').slice(0, 1).toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-base">{user?.name}</p>
              <p className="text-xs text-slate-500">
                {user?.email} • Role: <span className="capitalize">{user?.role}</span>
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Full Name</label>
            <div className="relative">
              <UserCircle className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Currency Preference</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="input-field"
              >
                <option value="INR">Indian Rupee (₹ INR)</option>
                <option value="USD">US Dollar ($ USD)</option>
                <option value="EUR">Euro (€ EUR)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Theme Appearance</label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="input-field"
              >
                <option value="light">Light Clean</option>
                <option value="dark">Dark Mode</option>
              </select>
            </div>
          </div>

          {saved && <p className="text-xs font-semibold text-emerald-600">{saved}</p>}

          <button type="submit" className="btn-primary">
            <Save className="h-4 w-4" /> Save Profile
          </button>
        </form>
      </div>
    </AppLayout>
  );
}
