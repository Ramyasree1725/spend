import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatMoney } from '../utils/format';

export default function CalendarPage() {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';
  const [cursor, setCursor] = useState(new Date());
  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [bills, setBills] = useState([]);

  useEffect(() => {
    Promise.all([api.getIncomes(), api.getExpenses(), api.getBills()]).then(([i, e, b]) => {
      setIncomes(i);
      setExpenses(e);
      setBills(b);
    });
  }, []);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const eventsByDay = {};
  const addEvent = (dateStr, type, label) => {
    const d = new Date(dateStr);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const day = d.getDate();
      eventsByDay[day] = eventsByDay[day] || [];
      eventsByDay[day].push({ type, label });
    }
  };

  incomes.forEach((i) => addEvent(i.date, 'income', `+${formatMoney(i.amount, currency)}`));
  expenses.forEach((e) => addEvent(e.date, 'expense', `-${formatMoney(e.amount, currency)}`));
  bills.forEach((b) => addEvent(b.dueDate, 'bill', `Bill: ${b.title}`));

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Financial Calendar</h1>
            <p className="text-sm text-slate-500">
              See income days, expenses, and upcoming bill due dates on one monthly view.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCursor(new Date(year, month - 1, 1))}
              className="btn-secondary p-2"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-bold min-w-[130px] text-center">
              {cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </span>
            <button
              onClick={() => setCursor(new Date(year, month + 1, 1))}
              className="btn-secondary p-2"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="glass-card p-4 overflow-x-auto">
          <div className="grid grid-cols-7 gap-2 min-w-[680px] text-center text-xs font-semibold text-slate-500 pb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2 min-w-[680px]">
            {Array.from({ length: firstDay }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-24 rounded-xl bg-slate-50/50 dark:bg-slate-900/40" />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
              const evts = eventsByDay[day] || [];
              return (
                <div
                  key={day}
                  className="h-24 rounded-xl border border-slate-200/80 dark:border-slate-800 p-2 overflow-y-auto"
                >
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{day}</p>
                  <div className="mt-1 space-y-1">
                    {evts.slice(0, 3).map((ev, i) => (
                      <div
                        key={i}
                        className={`truncate rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          ev.type === 'income'
                            ? 'bg-emerald-50 text-emerald-700'
                            : ev.type === 'bill'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {ev.label}
                      </div>
                    ))}
                    {evts.length > 3 && (
                      <p className="text-[10px] text-slate-400">+{evts.length - 3} more</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
