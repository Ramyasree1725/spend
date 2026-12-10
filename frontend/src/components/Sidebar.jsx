import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  Receipt,
  PieChart,
  Sparkles,
  MessageSquareText,
  LineChart,
  Target,
  CalendarClock,
  CalendarDays,
  History,
  FileBarChart2,
  Bell,
  UserCircle,
  Settings,
  ShieldCheck,
  LifeBuoy,
  X,
  Wallet,
  Calculator,
  Landmark,
  Users,
  Scale,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SECTIONS = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/income', label: 'Income', icon: TrendingUp },
      { to: '/expenses', label: 'Expenses', icon: Receipt },
      { to: '/budgets', label: 'Budgets', icon: PieChart },
      { to: '/transactions', label: 'Transactions', icon: History },
    ],
  },
  {
    label: 'SmartSpend AI',
    items: [
      { to: '/ai-analyzer', label: 'AI Analyzer', icon: Sparkles },
      { to: '/ai-chat', label: 'AI Assistant', icon: MessageSquareText },
      { to: '/predictions', label: 'Predictions', icon: LineChart },
    ],
  },
  {
    label: 'Planning & Reports',
    items: [
      { to: '/savings', label: 'Savings Goals', icon: Target },
      { to: '/investments', label: 'Investments & SIP', icon: Landmark },
      { to: '/net-worth', label: 'Net Worth', icon: Scale },
      { to: '/shared-wallets', label: 'Shared Wallets', icon: Users },
      { to: '/tax-estimator', label: 'Tax Estimator', icon: Calculator },
      { to: '/bills', label: 'Bills & Reminders', icon: CalendarClock },
      { to: '/calendar', label: 'Financial Calendar', icon: CalendarDays },
      { to: '/reports', label: 'Reports & Export', icon: FileBarChart2 },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/notifications', label: 'Notifications', icon: Bell },
      { to: '/profile', label: 'Profile', icon: UserCircle },
      { to: '/settings', label: 'Settings & Privacy', icon: Settings },
      { to: '/support', label: 'Help & Support', icon: LifeBuoy },
    ],
  },
];

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-navy-900 text-slate-300 flex flex-col border-r border-slate-800/80 transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800">
          <NavLink to="/dashboard" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center text-white shadow-lg shadow-violet-500/25">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold text-white tracking-tight">SmartSpend</span>
              <span className="ml-1 text-xs font-semibold text-violet-400">AI</span>
            </div>
          </NavLink>
          <button
            onClick={onClose}
            className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {SECTIONS.map((section) => (
            <div key={section.label}>
              <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {section.label}
              </p>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                          isActive
                            ? 'bg-gradient-to-r from-violet-600/90 to-blue-600/90 text-white shadow-sm'
                            : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}

          {user?.role === 'admin' && (
            <div>
              <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-violet-400">
                Administration
              </p>
              <NavLink
                to="/admin"
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`
                }
              >
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Admin Panel</span>
              </NavLink>
            </div>
          )}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="rounded-xl bg-slate-800/60 p-3 text-xs text-slate-400">
            <p className="font-semibold text-slate-200">Educational Insights</p>
            <p className="mt-0.5 leading-relaxed">
              SmartSpend AI helps you spot habits & plan calmly. Not financial advice.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
