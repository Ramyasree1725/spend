import { useEffect, useState } from 'react';
import { LifeBuoy, Send } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { api } from '../services/api';
import { formatDateShort } from '../utils/format';

const FAQS = [
  {
    q: 'Does SmartSpend AI connect to my real bank account or store card details?',
    a: 'No. By design, SmartSpend AI never asks for bank passwords, PINs, or card numbers. You stay in complete control with manual entries.',
  },
  {
    q: 'Are AI predictions and financial health scores guaranteed?',
    a: 'No. Predictions and health overviews are educational estimates calculated from your own logged history to help with planning.',
  },
  {
    q: 'How does auto-categorization work?',
    a: 'Our Scikit-learn TF-IDF + Logistic Regression model reads your expense title/description and suggests the most likely category.',
  },
];

export default function Support() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ subject: '', type: 'feedback', message: '' });
  const [sent, setSent] = useState(false);

  const load = () => api.getMyFeedback().then(setItems);
  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.submitFeedback(form);
    setForm({ subject: '', type: 'feedback', message: '' });
    setSent(true);
    setTimeout(() => setSent(false), 2500);
    load();
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Help Center & Feedback</h1>
          <p className="text-sm text-slate-500">
            Share feedback, report a technical issue, or browse common questions.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4 h-fit">
            <div className="flex items-center gap-2">
              <LifeBuoy className="h-5 w-5 text-violet-600" />
              <h2 className="text-base font-bold">Contact Support / Submit Feedback</h2>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Topic</label>
              <input
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="e.g. Suggestion for new category"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Request Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="input-field"
              >
                <option value="feedback">General Feedback</option>
                <option value="bug">Report Technical Issue</option>
                <option value="support">Account Support</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Message</label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us how we can help..."
                className="input-field"
              />
            </div>
            {sent && (
              <p className="text-xs font-semibold text-emerald-600">
                Thanks! Your message has been sent to the team.
              </p>
            )}
            <button type="submit" className="btn-primary">
              <Send className="h-4 w-4" /> Submit Request
            </button>
          </form>

          <div className="space-y-6">
            <div className="glass-card p-6 space-y-4">
              <h2 className="text-base font-bold">Frequently Asked Questions</h2>
              <div className="space-y-3">
                {FAQS.map((f) => (
                  <div key={f.q} className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4">
                    <p className="text-sm font-bold">{f.q}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {f.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-6 space-y-3">
              <h2 className="text-base font-bold">Your Recent Requests</h2>
              {items.length ? (
                items.map((f) => (
                  <div key={f._id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs">
                    <div className="flex justify-between font-bold">
                      <span>{f.subject}</span>
                      <span className="uppercase text-violet-600">{f.status}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 mt-1">{f.message}</p>
                    {f.adminReply && (
                      <p className="mt-2 rounded bg-emerald-50 dark:bg-emerald-500/10 p-2 text-emerald-700 dark:text-emerald-300">
                        Reply: {f.adminReply}
                      </p>
                    )}
                    <p className="mt-1 text-slate-400">{formatDateShort(f.createdAt)}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400">No support requests submitted yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
