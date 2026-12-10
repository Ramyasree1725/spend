const express = require('express');
const { body } = require('express-validator');

const Income = require('../models/Income');
const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');
const Bill = require('../models/Bill');
const Notification = require('../models/Notification');
const Category = require('../models/Category');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');
const { analyzeUserExpenses } = require('../services/aiService');

const router = express.Router();
router.use(protect);

const checkBudgetAndNotify = async (user, expense) => {
  try {
    const d = new Date(expense.date);
    const month = d.getMonth() + 1;
    const year = d.getFullYear();

    const budget = await Budget.findOne({ userId: user._id, month, year });
    if (!budget) return;

    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);
    const monthExpenses = await Expense.find({
      userId: user._id,
      date: { $gte: start, $lt: end },
    }).lean();

    const totalSpent = monthExpenses.reduce((s, e) => s + e.amount, 0);
    if (user.notificationPreferences?.budgetAlerts && budget.totalBudget > 0) {
      if (totalSpent >= budget.totalBudget) {
        await Notification.create({
          userId: user._id,
          type: 'budget',
          title: 'Monthly budget reached',
          message: `Your monthly spending (₹${totalSpent.toLocaleString('en-IN')}) has reached your ₹${budget.totalBudget.toLocaleString('en-IN')} budget.`,
        });
      } else if (totalSpent >= budget.totalBudget * 0.85) {
        await Notification.create({
          userId: user._id,
          type: 'budget',
          title: 'Approaching monthly budget',
          message: `You've used ${Math.round((totalSpent / budget.totalBudget) * 100)}% of your monthly budget.`,
        });
      }
    }

    if (user.notificationPreferences?.unusualSpending && monthExpenses.length >= 4) {
      const avg = totalSpent / monthExpenses.length;
      if (expense.amount > avg * 2.4) {
        await Notification.create({
          userId: user._id,
          type: 'anomaly',
          title: 'Unusual expense detected',
          message: `"${expense.title}" (₹${expense.amount.toLocaleString('en-IN')}) is significantly higher than your typical expense.`,
        });
      }
    }
  } catch {
    // Non-blocking notification helper
  }
};

// Dashboard Overview
router.get('/dashboard', async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const month = Number(req.query.month) || now.getMonth() + 1;
    const year = Number(req.query.year) || now.getFullYear();

    const [incomes, expenses, budget, goals, bills, notifications] = await Promise.all([
      Income.find({ userId }).sort({ date: -1 }).lean(),
      Expense.find({ userId }).sort({ date: -1 }).lean(),
      Budget.findOne({ userId, month, year }).lean(),
      SavingsGoal.find({ userId }).lean(),
      Bill.find({ userId }).sort({ dueDate: 1 }).lean(),
      Notification.find({ userId }).sort({ createdAt: -1 }).limit(10).lean(),
    ]);

    const totalIncome = incomes.reduce((s, i) => s + i.amount, 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const totalSavings = goals.reduce((s, g) => s + g.savedAmount, 0);

    const monthIncomes = incomes.filter((i) => {
      const d = new Date(i.date);
      return d.getMonth() + 1 === month && d.getFullYear() === year;
    });
    const monthExpenses = expenses.filter((e) => {
      const d = new Date(e.date);
      return d.getMonth() + 1 === month && d.getFullYear() === year;
    });

    const monthlyIncome = monthIncomes.reduce((s, i) => s + i.amount, 0);
    const monthlyExpense = monthExpenses.reduce((s, e) => s + e.amount, 0);

    const analysis = await analyzeUserExpenses(
      expenses,
      budget?.categories || [],
      monthlyIncome || totalIncome
    );

    const recentTransactions = [
      ...incomes.map((i) => ({ ...i, txType: 'income' })),
      ...expenses.map((e) => ({ ...e, txType: 'expense' })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 8);

    res.json({
      summary: {
        totalIncome,
        totalExpenses,
        availableBalance: totalIncome - totalExpenses,
        totalSavings,
        monthlyIncome,
        monthlyExpense,
        monthlyBudget: budget?.totalBudget || 0,
      },
      budget,
      goals,
      upcomingBills: bills.filter((b) => b.status !== 'paid').slice(0, 5),
      recentTransactions,
      analysis,
      unreadNotifications: notifications.filter((n) => !n.isRead).length,
    });
  } catch (error) {
    next(error);
  }
});

// Incomes CRUD
router.get('/incomes', async (req, res, next) => {
  try {
    const items = await Income.find({ userId: req.user._id }).sort({ date: -1 });
    res.json(items);
  } catch (error) {
    next(error);
  }
});

router.post(
  '/incomes',
  [
    body('title').trim().notEmpty().withMessage('Income title is required.'),
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0.'),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const item = await Income.create({ ...req.body, userId: req.user._id });
      res.status(201).json(item);
    } catch (error) {
      next(error);
    }
  }
);

router.put('/incomes/:id', async (req, res, next) => {
  try {
    const item = await Income.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ message: 'Income record not found.' });
    res.json(item);
  } catch (error) {
    next(error);
  }
});

router.delete('/incomes/:id', async (req, res, next) => {
  try {
    const item = await Income.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!item) return res.status(404).json({ message: 'Income record not found.' });
    res.json({ message: 'Income deleted.' });
  } catch (error) {
    next(error);
  }
});

// Expenses CRUD
router.get('/expenses', async (req, res, next) => {
  try {
    const items = await Expense.find({ userId: req.user._id }).sort({ date: -1 });
    res.json(items);
  } catch (error) {
    next(error);
  }
});

router.post(
  '/expenses',
  [
    body('title').trim().notEmpty().withMessage('Expense title is required.'),
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0.'),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const item = await Expense.create({ ...req.body, userId: req.user._id });
      await checkBudgetAndNotify(req.user, item);
      res.status(201).json(item);
    } catch (error) {
      next(error);
    }
  }
);

router.put('/expenses/:id', async (req, res, next) => {
  try {
    const item = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ message: 'Expense record not found.' });
    res.json(item);
  } catch (error) {
    next(error);
  }
});

router.delete('/expenses/:id', async (req, res, next) => {
  try {
    const item = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!item) return res.status(404).json({ message: 'Expense record not found.' });
    res.json({ message: 'Expense deleted.' });
  } catch (error) {
    next(error);
  }
});

// Budgets
router.get('/budgets', async (req, res, next) => {
  try {
    const budgets = await Budget.find({ userId: req.user._id }).sort({ year: -1, month: -1 });
    res.json(budgets);
  } catch (error) {
    next(error);
  }
});

router.post('/budgets', async (req, res, next) => {
  try {
    const now = new Date();
    const month = Number(req.body.month) || now.getMonth() + 1;
    const year = Number(req.body.year) || now.getFullYear();

    const budget = await Budget.findOneAndUpdate(
      { userId: req.user._id, month, year },
      {
        userId: req.user._id,
        month,
        year,
        totalBudget: Number(req.body.totalBudget) || 0,
        categories: req.body.categories || [],
      },
      { upsert: true, new: true, runValidators: true }
    );
    res.status(201).json(budget);
  } catch (error) {
    next(error);
  }
});

// Savings Goals
router.get('/goals', async (req, res, next) => {
  try {
    const goals = await SavingsGoal.find({ userId: req.user._id }).sort({ targetDate: 1 });
    res.json(goals);
  } catch (error) {
    next(error);
  }
});

router.post('/goals', async (req, res, next) => {
  try {
    const goal = await SavingsGoal.create({ ...req.body, userId: req.user._id });
    res.status(201).json(goal);
  } catch (error) {
    next(error);
  }
});

router.put('/goals/:id', async (req, res, next) => {
  try {
    const goal = await SavingsGoal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!goal) return res.status(404).json({ message: 'Savings goal not found.' });

    if (goal.savedAmount >= goal.targetAmount && req.user.notificationPreferences?.budgetAlerts) {
      await Notification.create({
        userId: req.user._id,
        type: 'savings',
        title: 'Savings goal milestone reached!',
        message: `Congratulations! You reached your "${goal.title}" target of ₹${goal.targetAmount.toLocaleString('en-IN')}.`,
      });
    }
    res.json(goal);
  } catch (error) {
    next(error);
  }
});

router.delete('/goals/:id', async (req, res, next) => {
  try {
    const goal = await SavingsGoal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!goal) return res.status(404).json({ message: 'Savings goal not found.' });
    res.json({ message: 'Savings goal deleted.' });
  } catch (error) {
    next(error);
  }
});

// Bills & Subscriptions
router.get('/bills', async (req, res, next) => {
  try {
    const bills = await Bill.find({ userId: req.user._id }).sort({ dueDate: 1 });
    res.json(bills);
  } catch (error) {
    next(error);
  }
});

router.post('/bills', async (req, res, next) => {
  try {
    const bill = await Bill.create({ ...req.body, userId: req.user._id });
    res.status(201).json(bill);
  } catch (error) {
    next(error);
  }
});

router.put('/bills/:id', async (req, res, next) => {
  try {
    const bill = await Bill.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!bill) return res.status(404).json({ message: 'Bill not found.' });
    res.json(bill);
  } catch (error) {
    next(error);
  }
});

router.delete('/bills/:id', async (req, res, next) => {
  try {
    const bill = await Bill.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!bill) return res.status(404).json({ message: 'Bill not found.' });
    res.json({ message: 'Bill deleted.' });
  } catch (error) {
    next(error);
  }
});

// Notifications
router.get('/notifications', async (req, res, next) => {
  try {
    const items = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    next(error);
  }
});

router.put('/notifications/:id/read', async (req, res, next) => {
  try {
    const item = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { isRead: true },
      { new: true }
    );
    if (!item) return res.status(404).json({ message: 'Notification not found.' });
    res.json(item);
  } catch (error) {
    next(error);
  }
});

router.put('/notifications/read-all', async (req, res, next) => {
  try {
    await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });
    res.json({ message: 'All notifications marked as read.' });
  } catch (error) {
    next(error);
  }
});

// Reports
router.get('/reports/monthly', async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [incomes, expenses] = await Promise.all([
      Income.find({ userId }).lean(),
      Expense.find({ userId }).lean(),
    ]);
    res.json({ incomes, expenses });
  } catch (error) {
    next(error);
  }
});

// Categories (available to users for dropdowns)
router.get('/categories', async (req, res, next) => {
  try {
    const cats = await Category.find().sort({ name: 1 }).lean();
    res.json(cats);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
