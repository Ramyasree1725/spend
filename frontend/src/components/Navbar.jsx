import { Bell, LogOut, Menu, Moon, Sun } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api, isDemoMode } from '../services/api';
import { getGreeting } from '../utils/format';

export default function Navbar({ onOpenSidebar, unreadCount = 0 }) {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  const toggleTheme = async () => {
    const nextTheme = user?.theme === 'dark' ? 'light' : 'dark';
    try {
      const res = await api.updateProfile({ theme: nextTheme });
      refreshUser(res.user);
    } catch {
      refreshUser({ ...user, theme: nextTheme });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/85 backdrop-blur px-4 sm:px-6 py-3.5">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="lg:hidden rounded-xl p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
            {getGreeting()}, {user?.name?.split(' ')[0] || 'Friend'} 👋
          </p>
          <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400">
            Here’s a calm, clear view of your personal finances today.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {isDemoMode() && (
          <span className="hidden md:inline-flex items-center rounded-full bg-violet-100 dark:bg-violet-500/20 px-3 py-1 text-xs font-semibold text-violet-700 dark:text-violet-300">
            Instant Demo Mode
          </span>
        )}

        <button
          onClick={toggleTheme}
          className="rounded-xl p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          title="Switch light / dark theme"
        >
          {user?.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <Link
          to="/notifications"
          className="relative rounded-xl p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          title="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </Link>

        <Link
          to="/profile"
          className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
        >
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 text-white text-xs font-bold flex items-center justify-center">
            {(user?.name || 'U').slice(0, 1).toUpperCase()}
          </div>
          <span className="hidden sm:inline text-xs font-semibold text-slate-700 dark:text-slate-200">
            {user?.name}
          </span>
        </Link>

        <button
          onClick={handleLogout}
          className="rounded-xl p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition"
          title="Sign out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
