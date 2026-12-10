import { useState } from 'react';
import { Bot, Send, Sparkles, User } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { api } from '../services/api';

const QUICK_PROMPTS = [
  'What are my highest expenses?',
  'How much did I spend this month?',
  'Give me a monthly summary.',
  'How are my budgets doing?',
  'Predict next month expenses.',
];

export default function AIChat() {
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hi! I’m your SmartSpend AI assistant. Ask me anything about your own income, expenses, budgets, or next month’s spending estimate.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendQuestion = async (text) => {
    const q = (text || input).trim();
    if (!q || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { sender: 'user', text: q }]);
    setLoading(true);
    try {
      const res = await api.askChatbot(q);
      setMessages((prev) => [...prev, { sender: 'bot', text: res.reply }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-5">
        <div>
          <h1 className="text-2xl font-bold">AI Finance Assistant</h1>
          <p className="text-sm text-slate-500">
            Answers are grounded strictly in your authenticated account records.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              onClick={() => sendQuestion(q)}
              className="rounded-full border border-violet-200 dark:border-violet-800 bg-violet-50/70 dark:bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-700 dark:text-violet-300 hover:bg-violet-100 transition"
            >
              <Sparkles className="inline h-3 w-3 mr-1" />
              {q}
            </button>
          ))}
        </div>

        <div className="glass-card flex flex-col h-[500px]">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                    m.sender === 'user'
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-violet-600'
                  }`}
                >
                  {m.sender === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && <p className="text-xs text-slate-400">SmartSpend AI is thinking...</p>}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion();
            }}
            className="p-4 border-t border-slate-200 dark:border-slate-800 flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your spending, budgets, or savings..."
              className="input-field"
            />
            <button type="submit" disabled={loading} className="btn-primary shrink-0">
              <Send className="h-4 w-4" /> Send
            </button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
