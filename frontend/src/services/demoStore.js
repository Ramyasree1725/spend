// Local realistic store so SmartSpend AI can be previewed immediately in Demo Mode
// or when the backend isn't running yet, while preserving full CRUD & AI logic.

const STORAGE_KEY = 'smartspend_demo_state_v1';

const daysAgo = (days) => new Date(Date.now() - days * 86400000).toISOString();
const daysAhead = (days) => new Date(Date.now() + days * 86400000).toISOString();
const uid = () => `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

const createInitialState = () => {
  const now = new Date();
  return {
    users: [
      {
        id: 'demo_user_1',
        name: 'Ananya Sharma',
        email: 'ananya@smartspend.ai',
        role: 'user',
        currency: 'INR',
        theme: 'light',
        avatar: '',
        isActive: true,
        privacySettings: { analyticsOptIn: true, aiInsightsOptIn: true },
        notificationPreferences: {
          budgetAlerts: true,
          billReminders: true,
          unusualSpending: true,
          monthlyReport: true,
        },
        createdAt: daysAgo(90),
      },
      {
        id: 'demo_admin_1',
        name: 'SmartSpend Admin',
        email: 'admin@smartspend.ai',
        role: 'admin',
        currency: 'INR',
        theme: 'light',
        avatar: '',
        isActive: true,
        privacySettings: { analyticsOptIn: true, aiInsightsOptIn: true },
        notificationPreferences: {
          budgetAlerts: true,
          billReminders: true,
          unusualSpending: true,
          monthlyReport: true,
        },
        createdAt: daysAgo(120),
      },
    ],
    categories: [
      { _id: 'cat1', name: 'Food', type: 'expense', color: '#7C3AED' },
      { _id: 'cat2', name: 'Travel', type: 'expense', color: '#2563EB' },
      { _id: 'cat3', name: 'Shopping', type: 'expense', color: '#EC4899' },
      { _id: 'cat4', name: 'Education', type: 'expense', color: '#0EA5E9' },
      { _id: 'cat5', name: 'Entertainment', type: 'expense', color: '#F59E0B' },
      { _id: 'cat6', name: 'Bills', type: 'expense', color: '#10B981' },
      { _id: 'cat7', name: 'Healthcare', type: 'expense', color: '#EF4444' },
      { _id: 'cat8', name: 'Other', type: 'expense', color: '#64748B' },
    ],
    incomes: [
      { _id: 'inc1', title: 'Monthly Tech Salary', amount: 42000, category: 'Salary', date: daysAgo(9), description: 'Monthly salary credit' },
      { _id: 'inc2', title: 'UI Design Freelance', amount: 8500, category: 'Freelancing', date: daysAgo(4), description: 'Landing page client work' },
      { _id: 'inc3', title: 'Monthly Tech Salary', amount: 42000, category: 'Salary', date: daysAgo(39), description: 'Last month salary' },
      { _id: 'inc4', title: 'Monthly Tech Salary', amount: 40000, category: 'Salary', date: daysAgo(69), description: 'Two months ago salary' },
    ],
    expenses: [
      { _id: 'exp1', title: 'Organic Vegetables & Groceries', amount: 1450, category: 'Food', paymentType: 'UPI', date: daysAgo(1), description: 'Weekly fresh groceries' },
      { _id: 'exp2', title: 'Metro Smart Card Recharge', amount: 600, category: 'Travel', paymentType: 'UPI', date: daysAgo(2), description: 'Daily commute pass' },
      { _id: 'exp3', title: 'College Reference Books', amount: 1850, category: 'Education', paymentType: 'Card', date: daysAgo(3), description: 'React & ML study material' },
      { _id: 'exp4', title: 'Electricity & Fiber Internet', amount: 2350, category: 'Bills', paymentType: 'NetBanking', date: daysAgo(5), description: 'Monthly utility bills' },
      { _id: 'exp5', title: 'Weekend Movie & Dinner', amount: 1120, category: 'Entertainment', paymentType: 'Card', date: daysAgo(6), description: 'Hangout with friends' },
      { _id: 'exp6', title: 'Winter Jacket & Sneakers', amount: 5400, category: 'Shopping', paymentType: 'Card', date: daysAgo(7), description: 'Seasonal wardrobe upgrade' },
      { _id: 'exp7', title: 'Pharmacy Health Checkup', amount: 950, category: 'Healthcare', paymentType: 'UPI', date: daysAgo(8), description: 'Vitamins and consultation' },
      { _id: 'exp8', title: 'Last Month Groceries & Cafe', amount: 4200, category: 'Food', paymentType: 'UPI', date: daysAgo(34), description: 'Monthly food' },
      { _id: 'exp9', title: 'Last Month Fuel & Cabs', amount: 2100, category: 'Travel', paymentType: 'UPI', date: daysAgo(37), description: 'Commute' },
      { _id: 'exp10', title: 'Python Certification Course', amount: 2999, category: 'Education', paymentType: 'Card', date: daysAgo(41), description: 'Upskilling' },
      { _id: 'exp11', title: 'Previous Month Groceries', amount: 3900, category: 'Food', paymentType: 'UPI', date: daysAgo(64), description: 'Monthly groceries' },
      { _id: 'exp12', title: 'Previous Month Utilities', amount: 4800, category: 'Bills', paymentType: 'NetBanking', date: daysAgo(68), description: 'Utility bills' },
    ],
    budgets: [
      {
        _id: 'bud1',
        month: now.getMonth() + 1,
        year: now.getFullYear(),
        totalBudget: 20000,
        categories: [
          { name: 'Food', limit: 4500 },
          { name: 'Travel', limit: 2500 },
          { name: 'Shopping', limit: 4000 },
          { name: 'Education', limit: 3500 },
          { name: 'Bills', limit: 3500 },
          { name: 'Entertainment', limit: 2000 },
        ],
      },
    ],
    goals: [
      { _id: 'goal1', title: 'New Laptop', targetAmount: 65000, savedAmount: 38000, targetDate: daysAhead(120), category: 'Tech' },
      { _id: 'goal2', title: 'Emergency Cushion', targetAmount: 50000, savedAmount: 32500, targetDate: daysAhead(180), category: 'Security' },
      { _id: 'goal3', title: 'Education & Courses', targetAmount: 20000, savedAmount: 14000, targetDate: daysAhead(75), category: 'Education' },
    ],
    bills: [
      { _id: 'bill1', title: 'BESCOM Electricity Bill', amount: 1450, category: 'Electricity', dueDate: daysAhead(4), recurring: true, status: 'upcoming' },
      { _id: 'bill2', title: 'ACT Fibernet Broadband', amount: 999, category: 'Internet', dueDate: daysAhead(8), recurring: true, status: 'upcoming' },
      { _id: 'bill3', title: 'Jio Mobile Postpaid', amount: 599, category: 'Mobile Recharge', dueDate: daysAgo(2), recurring: true, status: 'paid' },
      { _id: 'bill4', title: 'Spotify & Cloud Backup', amount: 329, category: 'Subscription', dueDate: daysAhead(12), recurring: true, status: 'upcoming' },
    ],
    notifications: [
      { _id: 'not1', type: 'budget', title: 'Shopping budget exceeded', message: 'Your Shopping expenses (₹5,400) crossed your ₹4,000 category limit.', isRead: false, createdAt: daysAgo(1) },
      { _id: 'not2', type: 'bill', title: 'Electricity bill due in 4 days', message: 'Friendly reminder: BESCOM Electricity Bill (₹1,450) is due soon.', isRead: false, createdAt: daysAgo(1) },
      { _id: 'not3', type: 'anomaly', title: 'Unusual spend flagged', message: 'Winter Jacket & Sneakers (₹5,400) is higher than your usual spend.', isRead: true, createdAt: daysAgo(2) },
    ],
    feedback: [
      {
        _id: 'fb1',
        userId: { name: 'Ananya Sharma', email: 'ananya@smartspend.ai' },
        subject: 'Love the AI expense categorization!',
        type: 'feedback',
        message: 'Auto-categorizing grocery and metro expenses saves me so much time every evening.',
        status: 'resolved',
        adminReply: 'Thank you Ananya! Happy to help keep your daily tracking effortless.',
        createdAt: daysAgo(5),
      },
    ],
  };
};

export const loadDemoState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const init = createInitialState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
      return init;
    }
    return JSON.parse(raw);
  } catch {
    return createInitialState();
  }
};

export const saveDemoState = (state) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  return state;
};

export const resetDemoState = () => {
  const fresh = createInitialState();
  saveDemoState(fresh);
  return fresh;
};

const KEYWORD_MAP = {
  Food: ['vegetable', 'fruit', 'grocery', 'groceries', 'lunch', 'dinner', 'coffee', 'tea', 'milk', 'food', 'restaurant', 'cafe', 'snack', 'biryani'],
  Travel: ['bus', 'metro', 'train', 'cab', 'uber', 'ola', 'auto', 'petrol', 'fuel', 'flight', 'ticket', 'toll', 'parking'],
  Shopping: ['shirt', 'jeans', 'shoe', 'dress', 'gift', 'amazon', 'flipkart', 'mall', 'bag', 'watch', 'earphone', 'charger', 'jacket'],
  Education: ['book', 'college', 'course', 'tuition', 'exam', 'stationery', 'pen', 'notebook', 'study', 'workshop'],
  Entertainment: ['movie', 'cinema', 'netflix', 'spotify', 'ott', 'game', 'concert', 'park', 'show'],
  Bills: ['electricity', 'internet', 'wifi', 'broadband', 'mobile', 'recharge', 'gas', 'water', 'rent', 'bill', 'dth'],
  Healthcare: ['medicine', 'pharmacy', 'doctor', 'clinic', 'hospital', 'checkup', 'dental', 'scan', 'health', 'tablet'],
};

export const demoCategorize = (text = '') => {
  const lowered = text.toLowerCase();
  for (const [category, keywords] of Object.entries(KEYWORD_MAP)) {
    if (keywords.some((kw) => lowered.includes(kw))) {
      return { category, confidence: 0.86, method: 'smart-classifier' };
    }
  }
  return { category: 'Other', confidence: 0.52, method: 'smart-classifier' };
};

export const demoAnalyze = (expenses = [], budgets = [], monthlyIncome = 0) => {
  const now = new Date();
  const curMonth = now.getMonth();
  const curYear = now.getFullYear();
  const prevDate = new Date(curYear, curMonth - 1, 1);

  const cur = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === curMonth && d.getFullYear() === curYear;
  });
  const prev = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === prevDate.getMonth() && d.getFullYear() === prevDate.getFullYear();
  });

  const active = cur.length ? cur : expenses;
  const totalSpent = active.reduce((s, e) => s + Number(e.amount || 0), 0);
  const prevTotal = prev.reduce((s, e) => s + Number(e.amount || 0), 0);
  const monthChangePercent = prevTotal > 0 ? Number((((totalSpent - prevTotal) / prevTotal) * 100).toFixed(1)) : 0;

  const byCat = {};
  for (const e of active) {
    byCat[e.category] = (byCat[e.category] || 0) + Number(e.amount || 0);
  }
  const categoryBreakdown = Object.entries(byCat)
    .map(([category, amount]) => ({
      category,
      amount: Math.round(amount),
      share: totalSpent > 0 ? Number(((amount / totalSpent) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const avg = active.length ? totalSpent / active.length : 0;
  const anomalies = active
    .filter((e) => Number(e.amount) > avg * 2.1)
    .map((e) => ({
      id: e._id,
      title: e.title,
      category: e.category,
      amount: e.amount,
      date: e.date,
      reason: `About ${(Number(e.amount) / Math.max(avg, 1)).toFixed(1)}x your typical ₹${Math.round(avg)} purchase.`,
    }));

  const suggestions = [];
  if (categoryBreakdown[0]) {
    suggestions.push(
      `${categoryBreakdown[0].category} is your top spending area right now (${categoryBreakdown[0].share}% of this month). Trimming small extras here can quickly boost savings.`
    );
  }
  for (const b of budgets) {
    const spent = byCat[b.name] || 0;
    if (b.limit > 0 && spent >= b.limit * 0.85) {
      suggestions.push(
        `Your ${b.name} spending reached ${Math.round((spent / b.limit) * 100)}% of your ₹${b.limit.toLocaleString('en-IN')} limit — worth keeping an eye on.`
      );
    }
  }
  if (monthlyIncome > 0 && totalSpent > 0) {
    const savedPct = Math.round(((monthlyIncome - totalSpent) / monthlyIncome) * 100);
    if (savedPct >= 20) {
      suggestions.push(`You're keeping around ${savedPct}% of your monthly income — great consistency!`);
    }
  }
  if (!suggestions.length) {
    suggestions.push('Your expenses look steady and balanced. Keep logging daily transactions for deeper insights.');
  }

  return {
    highestCategory: categoryBreakdown[0] || null,
    totalSpent: Math.round(totalSpent),
    previousMonthTotal: Math.round(prevTotal),
    monthChangePercent,
    anomalies,
    suggestions,
    categoryBreakdown,
  };
};

export const demoPredictions = (expenses = []) => {
  const grouped = {};
  for (const exp of expenses) {
    const d = new Date(exp.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!grouped[key]) grouped[key] = { year: d.getFullYear(), month: d.getMonth() + 1, label: key, total: 0 };
    grouped[key].total += Number(exp.amount || 0);
  }
  const monthlyTotals = Object.values(grouped).sort((a, b) => a.year - b.year || a.month - b.month);
  if (!monthlyTotals.length) {
    return {
      monthlyTotals: [],
      prediction: {
        predictedAmount: 0,
        confidenceRange: { low: 0, high: 0 },
        trend: 'stable',
        note: 'Add some expenses to unlock next month forecasting.',
      },
    };
  }
  const vals = monthlyTotals.map((m) => m.total);
  const last = vals[vals.length - 1];
  const avg = vals.reduce((s, v) => s + v, 0) / vals.length;
  const slope = vals.length > 1 ? (last - vals[0]) / (vals.length - 1) : 0;
  const est = Math.max(0, Math.round(avg * 0.4 + (last + slope * 0.6) * 0.6));

  return {
    monthlyTotals,
    prediction: {
      predictedAmount: est,
      confidenceRange: { low: Math.round(est * 0.9), high: Math.round(est * 1.1) },
      trend: est > last * 1.04 ? 'increasing' : est < last * 0.96 ? 'decreasing' : 'stable',
      note: 'Estimate derived from your historical monthly totals — meant for guidance, not guaranteed.',
    },
  };
};

export const demoChat = (question = '', state) => {
  const q = question.toLowerCase();
  const totalIncome = state.incomes.reduce((s, i) => s + Number(i.amount), 0);
  const totalExpenses = state.expenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalSavings = state.goals.reduce((s, g) => s + Number(g.savedAmount), 0);
  const analysis = demoAnalyze(state.expenses, state.budgets[0]?.categories || [], totalIncome);
  const { prediction } = demoPredictions(state.expenses);

  if (q.includes('highest') || q.includes('most') || q.includes('top')) {
    const top = analysis.highestCategory;
    return top
      ? `Your highest spending category this month is **${top.category}** at ₹${top.amount.toLocaleString('en-IN')} (${top.share}% of your monthly spend).`
      : 'You have not logged any expenses yet.';
  }
  if (q.includes('predict') || q.includes('next month') || q.includes('future')) {
    return `Based on your past monthly history, next month's estimated spend is around **₹${prediction.predictedAmount.toLocaleString('en-IN')}**. Keep in mind this is an educational estimate.`;
  }
  if (q.includes('budget')) {
    const b = state.budgets[0];
    if (!b) return 'You do not have a monthly budget set yet. Head to Budgets to create one!';
    return `Your monthly budget is **₹${b.totalBudget.toLocaleString('en-IN')}**, and you've spent **₹${analysis.totalSpent.toLocaleString('en-IN')}** (${Math.round((analysis.totalSpent / Math.max(b.totalBudget, 1)) * 100)}%).`;
  }
  if (q.includes('save') || q.includes('goal')) {
    return `You have saved **₹${totalSavings.toLocaleString('en-IN')}** across ${state.goals.length} goals, with a net balance of **₹${(totalIncome - totalExpenses).toLocaleString('en-IN')}**.`;
  }
  if (q.includes('summary') || q.includes('spend') || q.includes('month')) {
    return `Here's your current snapshot: Total Income **₹${totalIncome.toLocaleString('en-IN')}**, Total Expenses **₹${totalExpenses.toLocaleString('en-IN')}**, Available Balance **₹${(totalIncome - totalExpenses).toLocaleString('en-IN')}**. Top category this month: **${analysis.highestCategory?.category || 'N/A'}**.`;
  }
  return `I checked your SmartSpend records: Income **₹${totalIncome.toLocaleString('en-IN')}**, Expenses **₹${totalExpenses.toLocaleString('en-IN')}**, Savings **₹${totalSavings.toLocaleString('en-IN')}**. Try asking "What are my highest expenses?", "How much did I spend this month?", or "Predict next month".`;
};

export const createDemoId = uid;
