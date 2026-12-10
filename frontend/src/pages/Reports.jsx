import { useEffect, useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatDateShort, formatMoney } from '../utils/format';

export default function Reports() {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';
  const [period, setPeriod] = useState('monthly');
  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    Promise.all([api.getIncomes(), api.getExpenses()]).then(([i, e]) => {
      setIncomes(i);
      setExpenses(e);
    });
  }, []);

  const cutoffDays = { daily: 1, weekly: 7, monthly: 30, yearly: 365 }[period] || 30;
  const cutoff = Date.now() - cutoffDays * 86400000;

  const filteredIncomes = incomes.filter((i) => new Date(i.date).getTime() >= cutoff);
  const filteredExpenses = expenses.filter((e) => new Date(e.date).getTime() >= cutoff);

  const totalInc = filteredIncomes.reduce((s, i) => s + Number(i.amount), 0);
  const totalExp = filteredExpenses.reduce((s, e) => s + Number(e.amount), 0);

  const byCat = {};
  filteredExpenses.forEach((e) => {
    byCat[e.category] = (byCat[e.category] || 0) + Number(e.amount);
  });
  const catRows = Object.entries(byCat).map(([category, amount]) => ({ category, amount }));

  const exportCSV = () => {
    const rows = [
      ['Type', 'Title', 'Category', 'Amount', 'Date'],
      ...filteredIncomes.map((i) => ['Income', i.title, i.category, i.amount, formatDateShort(i.date)]),
      ...filteredExpenses.map((e) => ['Expense', e.title, e.category, e.amount, formatDateShort(e.date)]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartspend-${period}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`SmartSpend AI — ${period.toUpperCase()} Financial Report`, 14, 18);
    doc.setFontSize(10);
    doc.text(`Account: ${user?.name || 'User'} | Income: ${totalInc} | Expenses: ${totalExp}`, 14, 26);
    autoTable(doc, {
      startY: 32,
      head: [['Type', 'Title', 'Category', 'Amount', 'Date']],
      body: [
        ...filteredIncomes.map((i) => ['Income', i.title, i.category, String(i.amount), formatDateShort(i.date)]),
        ...filteredExpenses.map((e) => ['Expense', e.title, e.category, String(e.amount), formatDateShort(e.date)]),
      ],
    });
    doc.save(`smartspend-${period}-report.pdf`);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Reports & Analytics</h1>
            <p className="text-sm text-slate-500">
              Review daily, weekly, monthly, or yearly totals and export clean CSV/PDF summaries.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={exportCSV} className="btn-secondary text-xs">
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" /> Export CSV
            </button>
            <button onClick={exportPDF} className="btn-primary text-xs">
              <FileText className="h-4 w-4" /> Export PDF
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          {['daily', 'weekly', 'monthly', 'yearly'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize transition ${
                period === p
                  ? 'bg-violet-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="glass-card p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Period Income</p>
            <p className="mt-2 text-2xl font-bold text-emerald-600">{formatMoney(totalInc, currency)}</p>
          </div>
          <div className="glass-card p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Period Expenses</p>
            <p className="mt-2 text-2xl font-bold text-rose-600">{formatMoney(totalExp, currency)}</p>
          </div>
          <div className="glass-card p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Net Cashflow</p>
            <p className="mt-2 text-2xl font-bold">{formatMoney(totalInc - totalExp, currency)}</p>
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-base font-bold mb-4">Category-wise Expenses ({period})</h2>
          <div className="h-72">
            {catRows.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={catRows}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v) => formatMoney(v, currency)} />
                  <Bar dataKey="amount" fill="#7C3AED" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                <Download className="h-4 w-4 mr-2" /> No expenses recorded in this window.
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
