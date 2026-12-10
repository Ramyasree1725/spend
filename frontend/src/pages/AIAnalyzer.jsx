import { useEffect, useState } from 'react';
import { AlertCircle, Brain, Lightbulb, Sparkles, TrendingDown, TrendingUp } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatDateShort, formatMoney } from '../utils/format';

export default function AIAnalyzer() {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';
  const [analysis, setAnalysis] = useState(null);
  const [sampleText, setSampleText] = useState('Bought fresh organic vegetables');
  const [catResult, setCatResult] = useState(null);

  useEffect(() => {
    api.getAnalysis().then(setAnalysis);
  }, []);

  const testCategorizer = async (e) => {
    e.preventDefault();
    const res = await api.categorize(sampleText);
    setCatResult(res);
  };

  if (!analysis) {
    return (
      <AppLayout>
        <div className="glass-card p-8 text-sm text-slate-500">Running SmartSpend AI analysis...</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">AI Expense Analyzer & Saving Tips</h1>
          <p className="text-sm text-slate-500">
            Spot spending patterns, unusual spikes, and educational saving opportunities.
          </p>
        </div>

        {/* Highlight Metrics */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="glass-card p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Highest Spending Area</p>
            <p className="mt-2 text-2xl font-bold text-violet-600">
              {analysis.highestCategory?.category || 'N/A'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {analysis.highestCategory
                ? `${formatMoney(analysis.highestCategory.amount, currency)} (${analysis.highestCategory.share}% share)`
                : 'Log expenses to see breakdown'}
            </p>
          </div>

          <div className="glass-card p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Current Period Spend</p>
            <p className="mt-2 text-2xl font-bold">{formatMoney(analysis.totalSpent, currency)}</p>
            <p className="mt-1 text-xs text-slate-500">
              Previous month: {formatMoney(analysis.previousMonthTotal, currency)}
            </p>
          </div>

          <div className="glass-card p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Month-over-Month Change</p>
            <div className="mt-2 flex items-center gap-2">
              {analysis.monthChangePercent > 0 ? (
                <TrendingUp className="h-5 w-5 text-rose-500" />
              ) : (
                <TrendingDown className="h-5 w-5 text-emerald-500" />
              )}
              <span className="text-2xl font-bold">{analysis.monthChangePercent}%</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">Compared with previous month</p>
          </div>
        </div>

        {/* Category Chart + Personalized Suggestions */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="glass-card p-5">
            <h2 className="text-base font-bold">Category Spending Comparison</h2>
            <div className="h-72 mt-4">
              {analysis.categoryBreakdown?.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analysis.categoryBreakdown} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis type="number" tick={{ fontSize: 12 }} />
                    <YAxis dataKey="category" type="category" width={95} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(val) => formatMoney(val, currency)} />
                    <Bar dataKey="amount" fill="#7C3AED" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No category data yet
                </div>
              )}
            </div>
          </div>

          <div className="glass-card p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-500" />
              <h2 className="text-base font-bold">Personalized Saving Suggestions</h2>
            </div>
            <div className="space-y-3">
              {analysis.suggestions.map((tip, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-violet-50/70 dark:bg-violet-500/10 border border-violet-100 dark:border-violet-800/40 p-3.5 text-sm text-slate-700 dark:text-slate-200"
                >
                  {tip}
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-400">
              Suggestions are educational recommendations generated from your logged history.
            </p>
          </div>
        </div>

        {/* Anomaly Alerts + Live Categorizer Sandbox */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="glass-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-rose-500" />
              <h2 className="text-base font-bold">Unusual Spending Alerts (Anomaly Detection)</h2>
            </div>
            {analysis.anomalies?.length ? (
              <div className="space-y-2.5">
                {analysis.anomalies.map((a, idx) => (
                  <div
                    key={a.id || idx}
                    className="rounded-xl border border-rose-200 dark:border-rose-800/50 bg-rose-50/60 dark:bg-rose-500/10 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{a.title}</p>
                      <span className="text-sm font-bold text-rose-600">
                        {formatMoney(a.amount, currency)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      {a.category} • {formatDateShort(a.date)} — {a.reason}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 py-4">
                No unusual spikes detected in your current expenses. Steady habits!
              </p>
            )}
          </div>

          <div className="glass-card p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-blue-600" />
              <h2 className="text-base font-bold">Try AI Auto-Categorizer</h2>
            </div>
            <p className="text-xs text-slate-500">
              Type any expense description to see how our TF-IDF + Logistic Regression model classifies it.
            </p>
            <form onSubmit={testCategorizer} className="flex gap-2">
              <input
                value={sampleText}
                onChange={(e) => setSampleText(e.target.value)}
                placeholder="e.g. Metro ticket or Electricity bill"
                className="input-field"
              />
              <button type="submit" className="btn-primary shrink-0">
                <Sparkles className="h-4 w-4" /> Classify
              </button>
            </form>
            {catResult && (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4 text-sm flex items-center justify-between">
                <span>
                  Predicted Category: <strong className="text-violet-600">{catResult.category}</strong>
                </span>
                <span className="text-xs text-slate-500">
                  Confidence: {Math.round((catResult.confidence || 0.8) * 100)}%
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
