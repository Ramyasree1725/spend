import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { api } from '../services/api';
import { formatDateShort } from '../utils/format';

export default function Notifications() {
  const [items, setItems] = useState([]);

  const load = () => api.getNotifications().then(setItems);
  useEffect(() => {
    load();
  }, []);

  const markRead = async (id) => {
    await api.markNotificationRead(id);
    load();
  };

  const markAll = async () => {
    await api.markAllNotificationsRead();
    load();
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Notifications</h1>
            <p className="text-sm text-slate-500">
              Budget alerts, bill reminders, savings milestones, and unusual spend notices.
            </p>
          </div>
          <button onClick={markAll} className="btn-secondary text-xs">
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </button>
        </div>

        <div className="glass-card divide-y divide-slate-100 dark:divide-slate-800">
          {items.length ? (
            items.map((n) => (
              <div
                key={n._id}
                className={`p-4 flex items-start justify-between gap-4 ${
                  n.isRead ? 'opacity-70' : 'bg-violet-50/40 dark:bg-violet-500/5'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-xl bg-violet-100 dark:bg-violet-500/20 text-violet-600 flex items-center justify-center shrink-0">
                    <Bell className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{n.title}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{n.message}</p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {n.type.toUpperCase()} • {formatDateShort(n.createdAt)}
                    </p>
                  </div>
                </div>
                {!n.isRead && (
                  <button
                    onClick={() => markRead(n._id)}
                    className="text-xs font-semibold text-violet-600 hover:underline shrink-0"
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))
          ) : (
            <p className="p-8 text-center text-sm text-slate-400">You’re all caught up!</p>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
