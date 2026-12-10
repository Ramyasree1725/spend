import { Link } from 'react-router-dom';
import PublicNavbar from '../components/PublicNavbar';

const MODULES = [
  'JWT Authentication & Role-Based Access',
  'Interactive Financial Dashboard',
  'Income & Expense CRUD Management',
  'Category-wise Monthly Budgets & Alerts',
  'AI Auto-Categorization (TF-IDF + Logistic Regression)',
  'Next-Month ML Expense Prediction',
  'Unusual Spending Anomaly Detection (Isolation Forest)',
  'Personalized AI Saving Suggestions',
  'Personal AI Finance Chatbot',
  'Savings Goals & Milestone Tracking',
  'Bill & Subscription Due Reminders',
  'Financial Calendar View',
  'Searchable Transaction History',
  'Reports & CSV / PDF Export',
  'Educational Financial Health Overview',
  'Admin User & Category Management',
];

export default function Features() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <PublicNavbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          Everything included in SmartSpend AI
        </h1>
        <p className="mt-3 text-slate-600">
          A complete full-stack FinTech + AI suite built for daily clarity.
        </p>

        <div className="mt-8 grid sm:grid-cols-2 gap-4">
          {MODULES.map((m, idx) => (
            <div key={m} className="glass-card p-4 flex items-center gap-3">
              <span className="h-7 w-7 rounded-lg bg-violet-100 text-violet-700 text-xs font-bold flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <span className="text-sm font-medium text-slate-800">{m}</span>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <Link to="/login" className="btn-primary">
            Try Live Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
