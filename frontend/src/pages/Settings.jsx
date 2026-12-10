import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, KeyRound, LogOut, RotateCcw, Trash2 } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api, isDemoMode } from '../services/api';
import { resetDemoState } from '../services/demoStore';

export default function Settings() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [statusMsg, setStatusMsg] = useState('');
  const [notifPrefs, setNotifPrefs] = useState(
    user?.notificationPreferences || {
      budgetAlerts: true,
      billReminders: true,
      unusualSpending: true,
      monthlyReport: true,
    }
  );
  const [privacy, setPrivacy] = useState(
    user?.privacySettings || { analyticsOptIn: true, aiInsightsOptIn: true }
  );

  const savePreferences = async (nextNotif, nextPrivacy) => {
    setNotifPrefs(nextNotif);
    setPrivacy(nextPrivacy);
    const res = await api.updateProfile({
      notificationPreferences: nextNotif,
      privacySettings: nextPrivacy,
    });
    refreshUser(res.user);
    setStatusMsg('Preferences saved.');
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const res = await api.changePassword(passwords);
    setPasswords({ currentPassword: '', newPassword: '' });
    setStatusMsg(res.message);
  };

  const handleDownloadData = async () => {
    const data = await api.exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smartspend-personal-data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLogoutAll = async () => {
    await api.logoutAllSessions();
    logout();
    navigate('/login');
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to permanently delete your account and data?')) return;
    await api.deleteAccount();
    logout();
    navigate('/');
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Settings & Privacy</h1>
          <p className="text-sm text-slate-500">
            Control your security, notification alerts, and personal data anytime.
          </p>
        </div>

        {statusMsg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-700">
            {statusMsg}
          </div>
        )}

        <div className="glass-card p-6 space-y-4">
          <h2 className="text-base font-bold">Notification & AI Privacy Preferences</h2>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            {[
              ['budgetAlerts', 'Budget limit alerts'],
              ['billReminders', 'Bill due reminders'],
              ['unusualSpending', 'Unusual spending alerts'],
              ['monthlyReport', 'Monthly report summaries'],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={!!notifPrefs[key]}
                  onChange={(e) =>
                    savePreferences({ ...notifPrefs, [key]: e.target.checked }, privacy)
                  }
                />
                <span>{label}</span>
              </label>
            ))}
            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={!!privacy.aiInsightsOptIn}
                onChange={(e) =>
                  savePreferences(notifPrefs, { ...privacy, aiInsightsOptIn: e.target.checked })
                }
              />
              <span>Enable personalized AI insights</span>
            </label>
          </div>
        </div>

        <form onSubmit={handlePasswordChange} className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-violet-600" />
            <h2 className="text-base font-bold">Change Password</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="password"
              required
              placeholder="Current password"
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="input-field"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="New password (min 6 chars)"
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <button type="submit" className="btn-primary text-xs">
            Update Password
          </button>
        </form>

        <div className="glass-card p-6 space-y-4">
          <h2 className="text-base font-bold">Data & Session Controls</h2>
          <div className="flex flex-wrap gap-3">
            <button onClick={handleDownloadData} className="btn-secondary text-xs">
              <Download className="h-4 w-4" /> Download Personal Data (JSON)
            </button>
            <button onClick={handleLogoutAll} className="btn-secondary text-xs">
              <LogOut className="h-4 w-4" /> Sign Out All Sessions
            </button>
            {isDemoMode() && (
              <button
                onClick={() => {
                  resetDemoState();
                  setStatusMsg('Demo data restored to fresh defaults.');
                }}
                className="btn-secondary text-xs"
              >
                <RotateCcw className="h-4 w-4" /> Reset Demo Sample Data
              </button>
            )}
            <button
              onClick={handleDeleteAccount}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-50 text-rose-700 px-4 py-2.5 text-xs font-semibold hover:bg-rose-100"
            >
              <Trash2 className="h-4 w-4" /> Delete Account
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
