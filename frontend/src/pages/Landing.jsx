import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  LineChart,
  ShieldCheck,
  Sparkles,
  Target,
  Wallet,
} from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50/60 via-white to-slate-50 text-slate-900">
      <PublicNavbar />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3.5 py-1.5 text-xs font-semibold text-violet-700">
              <Sparkles className="h-3.5 w-3.5" />
              Intelligent Personal Finance & Expense Manager
            </div>
            <h1 className="mt-5 text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              Feel calm and clear about{' '}
              <span className="bg-gradient-to-r from-violet-600 to-blue-600 bg-clip-text text-transparent">
                every rupee you spend.
              </span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              SmartSpend AI brings your daily expenses, income, monthly budgets, bill reminders, and
              savings goals into one friendly workspace — backed by machine learning that spots
              patterns and estimates next month’s spending before surprises happen.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary px-6 py-3 text-base">
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/login" className="btn-secondary px-6 py-3 text-base">
                Sign In / Try Instant Demo
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 pt-6 border-t border-slate-200/80 max-w-lg">
              <div>
                <p className="text-xl font-bold text-slate-900">20+</p>
                <p className="text-xs text-slate-500">Integrated Modules</p>
              </div>
              <div>
                <p className="text-xl font-bold text-slate-900">4 ML</p>
                <p className="text-xs text-slate-500">AI & Forecasting Tools</p>
              </div>
              <div>
                <p className="text-xl font-bold text-slate-900">100%</p>
                <p className="text-xs text-slate-500">Private & User-Owned</p>
              </div>
            </div>
          </div>

          {/* Illustrative Sample Dashboard Card */}
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-tr from-violet-200/50 via-blue-200/40 to-transparent rounded-3xl blur-2xl" />
            <div className="relative rounded-3xl bg-navy-900 p-6 text-white shadow-2xl border border-slate-800">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center">
                    <Wallet className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Good Morning! 👋</p>
                    <p className="text-xs text-slate-400">Personal Finance Overview</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                  On Track
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-slate-800/70 p-4">
                  <p className="text-xs text-slate-400">Total Income</p>
                  <p className="mt-1 text-xl font-bold text-emerald-400">₹25,000</p>
                </div>
                <div className="rounded-2xl bg-slate-800/70 p-4">
                  <p className="text-xs text-slate-400">Monthly Expenses</p>
                  <p className="mt-1 text-xl font-bold text-rose-400">₹10,000</p>
                </div>
                <div className="rounded-2xl bg-slate-800/70 p-4">
                  <p className="text-xs text-slate-400">Available Balance</p>
                  <p className="mt-1 text-xl font-bold text-white">₹15,000</p>
                </div>
                <div className="rounded-2xl bg-slate-800/70 p-4">
                  <p className="text-xs text-slate-400">Total Savings</p>
                  <p className="mt-1 text-xl font-bold text-violet-300">₹5,000</p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-slate-800/70 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">Monthly Budget Progress</span>
                  <span className="text-violet-300 font-semibold">₹10,000 of ₹15,000 (67%)</span>
                </div>
                <div className="mt-2 h-2.5 w-full rounded-full bg-slate-700 overflow-hidden">
                  <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-violet-500 to-blue-500" />
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-violet-600/20 border border-violet-500/30 p-4 flex items-start gap-3">
                <Brain className="h-5 w-5 text-violet-300 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-violet-200">SmartSpend AI Insight</p>
                  <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                    Your expenses are comfortably within your monthly budget. Keep logging daily
                    purchases to improve next month’s forecast.
                  </p>
                </div>
              </div>

              <p className="mt-3 text-[11px] text-slate-500 text-center">
                Illustrative sample dashboard — not real financial data.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Designed to feel helpful, never overwhelming
          </h2>
          <p className="mt-3 text-slate-600 text-sm sm:text-base">
            Every screen focuses on clarity, gentle alerts, and practical next steps.
          </p>
        </div>

        <div className="mt-10 grid md:grid-cols-3 gap-6">
          {[
            {
              icon: Sparkles,
              title: 'Auto-Categorize Expenses',
              desc: 'Type "Bought fresh vegetables" or "Metro recharge" and let our ML classifier label it instantly.',
            },
            {
              icon: LineChart,
              title: 'Next-Month Forecasts',
              desc: 'Regression models turn your past months into a realistic spending estimate with confidence ranges.',
            },
            {
              icon: Target,
              title: 'Budgets, Bills & Goals',
              desc: 'Track category caps, upcoming utility reminders, and personal milestones in one place.',
            },
            {
              icon: Brain,
              title: 'Personal AI Assistant',
              desc: 'Ask "Where did I spend the most?" and get answers strictly grounded in your own numbers.',
            },
            {
              icon: CheckCircle2,
              title: 'Unusual Spend Alerts',
              desc: 'Isolation Forest anomaly checks gently highlight out-of-pattern spikes so nothing slips by.',
            },
            {
              icon: ShieldCheck,
              title: 'Privacy & Control First',
              desc: 'No bank passwords required. Export your JSON/CSV/PDF reports or delete data anytime.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="glass-card p-6 hover:shadow-md transition">
                <div className="h-11 w-11 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} SmartSpend AI — Intelligent Personal Finance Platform</p>
          <div className="flex gap-5">
            <Link to="/about" className="hover:text-slate-800">About</Link>
            <Link to="/features" className="hover:text-slate-800">Features</Link>
            <Link to="/login" className="hover:text-slate-800">Sign In</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
