const express = require('express');
const { body } = require('express-validator');
const RecurringRule = require('../models/RecurringRule');
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');

const router = express.Router();
router.use(protect);

const advanceNextRunDate = (dateValue, frequency) => {
  const d = new Date(dateValue);
  if (frequency === 'weekly') d.setDate(d.getDate() + 7);
  else if (frequency === 'yearly') d.setFullYear(d.getFullYear() + 1);
  else d.setMonth(d.getMonth() + 1);
  return d;
};

router.get('/', async (req, res, next) => {
  try {
    const rules = await RecurringRule.find({ userId: req.user._id }).sort({ nextRunDate: 1 }).lean();
    res.json(rules);
  } catch (error) {
    next(error);
  }
});

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required.'),
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0.'),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const rule = await RecurringRule.create({ ...req.body, userId: req.user._id });
      res.status(201).json(rule);
    } catch (error) {
      next(error);
    }
  }
);

router.post('/execute-due', async (req, res, next) => {
  try {
    const now = new Date();
    const dueRules = await RecurringRule.find({
      userId: req.user._id,
      isActive: true,
      nextRunDate: { $lte: now },
    });

    let executed = 0;
    for (const rule of dueRules) {
      if (rule.txType === 'income') {
        await Income.create({
          userId: req.user._id,
          title: rule.title,
          amount: rule.amount,
          category: rule.category || 'Salary',
          date: rule.nextRunDate,
          description: `Auto-logged (${rule.frequency})`,
        });
      } else {
        await Expense.create({
          userId: req.user._id,
          title: rule.title,
          amount: rule.amount,
          category: rule.category || 'Bills',
          paymentType: 'NetBanking',
          date: rule.nextRunDate,
          description: `Auto-logged (${rule.frequency})`,
        });
      }
      rule.nextRunDate = advanceNextRunDate(rule.nextRunDate, rule.frequency);
      await rule.save();
      executed += 1;
    }

    res.json({ executed });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const rule = await RecurringRule.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!rule) return res.status(404).json({ message: 'Recurring rule not found.' });
    res.json({ message: 'Recurring rule deleted.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
module.exports.advanceNextRunDate = advanceNextRunDate;
