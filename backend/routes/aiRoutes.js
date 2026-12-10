const express = require('express');
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');
const { protect } = require('../middleware/auth');
const {
  categorizeExpense,
  predictMonthlyExpense,
  analyzeUserExpenses,
  chatWithAssistant,
} = require('../services/aiService');

const router = express.Router();
router.use(protect);

const buildMonthlySeries = (expenses = []) => {
  const grouped = {};
  for (const exp of expenses) {
    const d = new Date(exp.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!grouped[key]) {
      grouped[key] = { year: d.getFullYear(), month: d.getMonth() + 1, label: key, total: 0 };
    }
    grouped[key].total += Number(exp.amount || 0);
  }
  return Object.values(grouped).sort((a, b) => a.year - b.year || a.month - b.month);
};

router.post('/categorize', async (req, res, next) => {
  try {
    const text = req.body.description || req.body.title || '';
    const result = await categorizeExpense(text);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/predictions', async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [expenses, incomes] = await Promise.all([
      Expense.find({ userId }).lean(),
      Income.find({ userId }).lean(),
    ]);

    const monthlyTotals = buildMonthlySeries(expenses);
    const avgIncome =
      incomes.length > 0
        ? incomes.reduce((s, i) => s + i.amount, 0) / Math.max(monthlyTotals.length, 1)
        : 25000;

    const prediction = await predictMonthlyExpense(monthlyTotals, avgIncome);
    res.json({ monthlyTotals, prediction });
  } catch (error) {
    next(error);
  }
});

router.get('/analyze', async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const [expenses, incomes, budget] = await Promise.all([
      Expense.find({ userId }).lean(),
      Income.find({ userId }).lean(),
      Budget.findOne({ userId, month: now.getMonth() + 1, year: now.getFullYear() }).lean(),
    ]);
    const totalIncome = incomes.reduce((s, i) => s + i.amount, 0);
    const analysis = await analyzeUserExpenses(expenses, budget?.categories || [], totalIncome);
    res.json(analysis);
  } catch (error) {
    next(error);
  }
});

router.post('/chat', async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [incomes, expenses, goals, budgets] = await Promise.all([
      Income.find({ userId }).lean(),
      Expense.find({ userId }).lean(),
      SavingsGoal.find({ userId }).lean(),
      Budget.find({ userId }).sort({ year: -1, month: -1 }).limit(1).lean(),
    ]);

    const totalIncome = incomes.reduce((s, i) => s + i.amount, 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const totalSavings = goals.reduce((s, g) => s + g.savedAmount, 0);

    const monthlyTotals = buildMonthlySeries(expenses);
    const prediction = await predictMonthlyExpense(monthlyTotals, totalIncome || 25000);
    const analysis = await analyzeUserExpenses(expenses, budgets[0]?.categories || [], totalIncome);

    const budgetCategories = (budgets[0]?.categories || []).map((c) => {
      const spent = expenses
        .filter((e) => e.category === c.name)
        .reduce((s, e) => s + e.amount, 0);
      return { name: c.name, limit: c.limit, spent };
    });

    const result = await chatWithAssistant(req.body.question || '', {
      totalIncome,
      totalExpenses,
      totalSavings,
      categoryBreakdown: analysis.categoryBreakdown,
      budgets: budgetCategories,
      predictedNextMonth: prediction.predictedAmount,
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
