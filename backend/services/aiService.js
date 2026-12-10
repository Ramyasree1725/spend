const axios = require('axios');

const AI_URL = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000';

const KEYWORD_MAP = {
  Food: ['vegetable', 'fruit', 'grocery', 'groceries', 'lunch', 'dinner', 'coffee', 'tea', 'milk', 'food', 'restaurant', 'cafe', 'snack', 'meal', 'biryani'],
  Travel: ['bus', 'metro', 'train', 'cab', 'uber', 'ola', 'auto', 'petrol', 'fuel', 'flight', 'ticket', 'toll', 'parking'],
  Shopping: ['shirt', 'jeans', 'shoe', 'dress', 'gift', 'amazon', 'flipkart', 'mall', 'bag', 'watch', 'earphone', 'charger'],
  Education: ['book', 'college', 'course', 'tuition', 'exam', 'stationery', 'pen', 'notebook', 'study', 'workshop'],
  Entertainment: ['movie', 'cinema', 'netflix', 'spotify', 'ott', 'game', 'concert', 'park', 'show'],
  Bills: ['electricity', 'internet', 'wifi', 'broadband', 'mobile', 'recharge', 'gas', 'water', 'rent', 'bill', 'dth'],
  Healthcare: ['medicine', 'pharmacy', 'doctor', 'clinic', 'hospital', 'checkup', 'dental', 'scan', 'health', 'tablet'],
};

const fallbackCategorize = (text = '') => {
  const lowered = text.toLowerCase();
  for (const [category, keywords] of Object.entries(KEYWORD_MAP)) {
    if (keywords.some((kw) => lowered.includes(kw))) {
      return { category, confidence: 0.78, method: 'node-fallback' };
    }
  }
  return { category: 'Other', confidence: 0.45, method: 'node-fallback' };
};

const fallbackPredict = (monthlyTotals = []) => {
  if (!monthlyTotals.length) {
    return {
      predictedAmount: 0,
      confidenceRange: { low: 0, high: 0 },
      trend: 'stable',
      note: 'Add a few months of expenses so SmartSpend AI can estimate future spending.',
    };
  }
  const ordered = [...monthlyTotals].sort((a, b) => a.year - b.year || a.month - b.month);
  const vals = ordered.map((m) => Number(m.total || 0));
  const last = vals[vals.length - 1];
  const avg = vals.reduce((s, v) => s + v, 0) / vals.length;
  const slope = vals.length > 1 ? (last - vals[0]) / (vals.length - 1) : 0;
  const est = Math.max(0, Math.round(avg * 0.4 + (last + slope * 0.5) * 0.6));
  return {
    predictedAmount: est,
    confidenceRange: { low: Math.round(est * 0.9), high: Math.round(est * 1.1) },
    trend: est > last * 1.04 ? 'increasing' : est < last * 0.96 ? 'decreasing' : 'stable',
    note: 'Estimated from your historical monthly expenses — meant as a planning guide, not a guarantee.',
  };
};

const fallbackAnalyze = (expenses = [], budgets = [], monthlyIncome = 0) => {
  if (!expenses.length) {
    return {
      highestCategory: null,
      totalSpent: 0,
      previousMonthTotal: 0,
      monthChangePercent: 0,
      anomalies: [],
      suggestions: ['Start adding expenses to unlock personalized insights and spending alerts.'],
      categoryBreakdown: [],
    };
  }

  const now = new Date();
  const curMonth = now.getMonth();
  const curYear = now.getFullYear();
  const prevMonthDate = new Date(curYear, curMonth - 1, 1);

  const curExpenses = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === curMonth && d.getFullYear() === curYear;
  });
  const prevExpenses = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === prevMonthDate.getMonth() && d.getFullYear() === prevMonthDate.getFullYear();
  });

  const activeList = curExpenses.length ? curExpenses : expenses;
  const totalSpent = activeList.reduce((s, e) => s + Number(e.amount || 0), 0);
  const prevTotal = prevExpenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const momPct = prevTotal > 0 ? Number((((totalSpent - prevTotal) / prevTotal) * 100).toFixed(1)) : 0;

  const byCat = {};
  for (const e of activeList) {
    byCat[e.category] = (byCat[e.category] || 0) + Number(e.amount || 0);
  }
  const categoryBreakdown = Object.entries(byCat)
    .map(([category, amount]) => ({
      category,
      amount: Math.round(amount),
      share: totalSpent > 0 ? Number(((amount / totalSpent) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const avgAmt = activeList.reduce((s, e) => s + Number(e.amount || 0), 0) / activeList.length;
  const anomalies = activeList
    .filter((e) => Number(e.amount) > avgAmt * 2.3)
    .slice(0, 5)
    .map((e) => ({
      id: e._id,
      title: e.title,
      category: e.category,
      amount: e.amount,
      date: e.date,
      reason: `Unusually high compared to your typical ₹${Math.round(avgAmt)} expense.`,
    }));

  const suggestions = [];
  if (categoryBreakdown[0]) {
    suggestions.push(
      `${categoryBreakdown[0].category} accounts for ${categoryBreakdown[0].share}% of your spending. Reviewing small recurring items here can unlock quick savings.`
    );
  }
  if (prevTotal > 0 && momPct > 10) {
    suggestions.push(`Your spending is up ${momPct}% from last month. Consider setting a gentle weekly cap.`);
  }
  for (const b of budgets) {
    const spent = byCat[b.name] || 0;
    if (b.limit > 0 && spent >= b.limit * 0.85) {
      suggestions.push(`Heads up: ${b.name} is at ${Math.round((spent / b.limit) * 100)}% of your ₹${b.limit} limit.`);
    }
  }
  if (monthlyIncome > 0 && totalSpent > 0) {
    const rate = Math.round(((monthlyIncome - totalSpent) / monthlyIncome) * 100);
    if (rate >= 20) suggestions.push(`You're saving around ${rate}% of your income — great momentum!`);
  }

  return {
    highestCategory: categoryBreakdown[0] || null,
    totalSpent: Math.round(totalSpent),
    previousMonthTotal: Math.round(prevTotal),
    monthChangePercent: momPct,
    anomalies,
    suggestions,
    categoryBreakdown,
  };
};

const fallbackChat = (question = '', context = {}) => {
  const q = question.toLowerCase();
  const income = Number(context.totalIncome || 0);
  const expenses = Number(context.totalExpenses || 0);
  const savings = Number(context.totalSavings || 0);
  const breakdown = context.categoryBreakdown || [];

  if (q.includes('highest') || q.includes('most') || q.includes('top')) {
    return breakdown[0]
      ? `Your highest spending category is **${breakdown[0].category}** at ₹${breakdown[0].amount.toLocaleString('en-IN')} (${breakdown[0].share}% of expenses).`
      : 'No expenses logged yet to determine your highest category.';
  }
  if (q.includes('predict') || q.includes('next month') || q.includes('future')) {
    return `Your estimated next-month spend is around **₹${Number(context.predictedNextMonth || 0).toLocaleString('en-IN')}**. This is an educational trend estimate, not a guarantee.`;
  }
  if (q.includes('budget')) {
    const near = (context.budgets || []).filter((b) => b.limit > 0 && b.spent / b.limit >= 0.8);
    return near.length
      ? `Budgets close to or over limit: ${near.map((b) => `${b.name} (${Math.round((b.spent / b.limit) * 100)}%)`).join(', ')}.`
      : 'All your tracked category budgets are currently within safe limits!';
  }
  return `Here's your snapshot: Income ₹${income.toLocaleString('en-IN')}, Expenses ₹${expenses.toLocaleString('en-IN')}, Balance ₹${(income - expenses).toLocaleString('en-IN')}, Savings ₹${savings.toLocaleString('en-IN')}.`;
};

const callAI = async (path, payload, fallbackFn) => {
  try {
    const { data } = await axios.post(`${AI_URL}${path}`, payload, { timeout: 3000 });
    return data;
  } catch {
    return fallbackFn();
  }
};

module.exports = {
  categorizeExpense: (description) =>
    callAI('/categorize', { description }, () => fallbackCategorize(description)),
  predictMonthlyExpense: (monthlyTotals, monthlyIncome) =>
    callAI('/predict', { monthlyTotals, monthlyIncome }, () => fallbackPredict(monthlyTotals)),
  analyzeUserExpenses: (expenses, budgets, monthlyIncome) =>
    callAI('/analyze', { expenses, budgets, monthlyIncome }, () =>
      fallbackAnalyze(expenses, budgets, monthlyIncome)
    ),
  chatWithAssistant: (question, context) =>
    callAI('/chat', { question, context }, () => ({ reply: fallbackChat(question, context) })),
};
