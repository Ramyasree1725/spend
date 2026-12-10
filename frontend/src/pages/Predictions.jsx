import { useEffect, useState } from 'react';
import { LineChart as LineIcon, Info } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatMoney } from '../utils/format';

export default function Predictions() {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';
  const [data, setData] = useState(null);

  useEffect(() => {
    api.getPredictions().then(setData);
  }, []);

  if (!data) {
    return (
      <AppLayout>
        <div className="glass-card p-8 text-sm text-slate-500">Calculating spending forecast...</div>
      </AppLayout>
    );
  }

  const { monthlyTotals, prediction } = data;
  const chartSeries = [
    ...monthlyTotals.map((m) => ({ label: m.label, Actual: Math.round(m.total), Forecast: null })),
    { label: 'Next Month (Est.)', Actual: null, Forecast: Math.round(prediction.predictedAmount) },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">ML Expense Predictions</h1>
          <p className="text-sm text-slate-500">
            Estimated future monthly spending based on your historical transaction trajectory.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="glass-card p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Next Month Estimate</p>
            <p className="mt-2 text-3xl font-bold text-violet-600">
              {formatMoney(prediction.predictedAmount, currency)}
            </p>
            <p className="mt-1 text-xs text-slate-500 capitalize">Trend: {prediction.trend}</p>
          </div>
          <div className="glass-card p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Expected Range</p>
            <p className="mt-2 text-lg font-bold">
              {formatMoney(prediction.confidenceRange?.low, currency)} –{' '}
              {formatMoney(prediction.confidenceRange?.high, currency)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Typical variance band</p>
          </div>
          <div className="glass-card p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Months Analyzed</p>
            <p className="mt-2 text-3xl font-bold">{monthlyTotals.length}</p>
            <p className="mt-1 text-xs text-slate-500">More months improve accuracy</p>
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <LineIcon className="h-5 w-5 text-violet-600" />
            <h2 className="text-base font-bold">Historical Spend & Next-Month Forecast</h2>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(val) => formatMoney(val, currency)} />
                <Line
                  type="monotone"
                  dataKey="Actual"
                  stroke="#2563EB"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="Forecast"
                  stroke="#7C3AED"
                  strokeWidth={3}
                  strokeDasharray="6 4"
                  dot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-800/40 p-3.5 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{prediction.note}</span>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
