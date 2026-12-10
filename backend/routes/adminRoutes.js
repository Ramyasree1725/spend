const express = require('express');
const User = require('../models/User');
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const Category = require('../models/Category');
const Feedback = require('../models/Feedback');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(protect, requireAdmin);

router.get('/stats', async (req, res, next) => {
  try {
    const [totalUsers, activeUsers, totalExpensesCount, totalIncomesCount, openFeedback, expenses] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ isActive: true }),
        Expense.countDocuments(),
        Income.countDocuments(),
        Feedback.countDocuments({ status: { $ne: 'resolved' } }),
        Expense.find().select('category amount').lean(),
      ]);

    const totalVolume = expenses.reduce((s, e) => s + e.amount, 0);
    const categoryUsage = {};
    for (const e of expenses) {
      categoryUsage[e.category] = (categoryUsage[e.category] || 0) + 1;
    }

    res.json({
      totalUsers,
      activeUsers,
      totalTransactions: totalExpensesCount + totalIncomesCount,
      openFeedback,
      totalVolume,
      categoryUsage: Object.entries(categoryUsage).map(([name, count]) => ({ name, count })),
    });
  } catch (error) {
    next(error);
  }
});

router.get('/users', async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 }).lean();
    res.json(users);
  } catch (error) {
    next(error);
  }
});

router.put('/users/:id', async (req, res, next) => {
  try {
    const { role, isActive } = req.body;
    const update = {};
    if (role !== undefined) update.role = role;
    if (isActive !== undefined) update.isActive = isActive;

    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json(user);
  } catch (error) {
    next(error);
  }
});

router.post('/categories', async (req, res, next) => {
  try {
    const cat = await Category.create(req.body);
    res.status(201).json(cat);
  } catch (error) {
    next(error);
  }
});

router.delete('/categories/:id', async (req, res, next) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: 'Category deleted.' });
  } catch (error) {
    next(error);
  }
});

router.get('/feedback', async (req, res, next) => {
  try {
    const list = await Feedback.find().populate('userId', 'name email').sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    next(error);
  }
});

router.put('/feedback/:id', async (req, res, next) => {
  try {
    const item = await Feedback.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, adminReply: req.body.adminReply },
      { new: true }
    );
    if (!item) return res.status(404).json({ message: 'Support request not found.' });
    res.json(item);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
