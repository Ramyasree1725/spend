import { Link } from 'react-router-dom';
import { HeartHandshake, Lock, Sparkles } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';

export default function About() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <PublicNavbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14">
        <span className="text-xs font-semibold uppercase tracking-wider text-violet-600">
          About SmartSpend AI
        </span>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-slate-900">
          Built to make everyday money habits clear and stress-free.
        </h1>
        <p className="mt-4 text-base text-slate-600 leading-relaxed">
          Most expense trackers only show a long list of past numbers. SmartSpend AI combines the
          MERN stack with Scikit-learn machine learning to help you understand <em>why</em> your
          spending shifts, catch unusual purchases early, and plan next month with confidence.
        </p>

        <div className="mt-10 grid sm:grid-cols-3 gap-5">
          <div className="glass-card p-5">
            <HeartHandshake className="h-6 w-6 text-violet-600" />
            <h3 className="mt-3 font-bold text-slate-900">Human-First Design</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Clear language, gentle nudges, and honest educational disclaimers — never confusing jargon.
            </p>
          </div>
          <div className="glass-card p-5">
            <Sparkles className="h-6 w-6 text-blue-600" />
            <h3 className="mt-3 font-bold text-slate-900">Practical ML</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              TF-IDF categorization, regression forecasting, and Isolation Forest anomaly checks.
            </p>
          </div>
          <div className="glass-card p-5">
            <Lock className="h-6 w-6 text-emerald-600" />
            <h3 className="mt-3 font-bold text-slate-900">Zero Bank Lock-in</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Manual control with no sensitive card or banking credentials stored on the platform.
            </p>
          </div>
        </div>

        <div className="mt-10">
          <Link to="/register" className="btn-primary">
            Start Tracking Smarter
          </Link>
        </div>
      </div>
    </div>
  );
}
