const crypto = require('crypto');
const express = require('express');
const { body } = require('express-validator');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const Income = require('../models/Income');
const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');
const Bill = require('../models/Bill');
const Notification = require('../models/Notification');
const Feedback = require('../models/Feedback');
const { protect, getJwtSecret } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');

const router = express.Router();

const signToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role, sessionVersion: user.sessionVersion },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  currency: user.currency,
  theme: user.theme,
  avatar: user.avatar,
  isActive: user.isActive,
  privacySettings: user.privacySettings,
  notificationPreferences: user.notificationPreferences,
  createdAt: user.createdAt,
});

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters.'),
    body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email address.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const { name, email, password, currency } = req.body;
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({ message: 'An account with this email already exists.' });
      }

      const user = await User.create({
        name,
        email,
        password,
        currency: currency || 'INR',
      });

      await Notification.create({
        userId: user._id,
        type: 'system',
        title: 'Welcome to SmartSpend AI!',
        message: 'Start by adding your monthly income, daily expenses, or setting a budget.',
      });

      const token = signToken(user);
      res.status(201).json({ token, user: sanitizeUser(user) });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email address.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email }).select('+password');
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }
      if (!user.isActive) {
        return res.status(403).json({ message: 'This account has been deactivated. Please contact support.' });
      }
      const token = signToken(user);
      res.json({ token, user: sanitizeUser(user) });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/forgot-password',
  [body('email').isEmail().normalizeEmail().withMessage('Valid email is required.')],
  validateRequest,
  async (req, res, next) => {
    try {
      const user = await User.findOne({ email: req.body.email }).select('+resetToken +resetTokenExpiry');
      if (!user) {
        return res.json({
          message: 'If an account matches that email, a password reset code has been generated.',
        });
      }
      const rawToken = crypto.randomBytes(3).toString('hex').toUpperCase();
      user.resetToken = crypto.createHash('sha256').update(rawToken).digest('hex');
      user.resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000);
      await user.save({ validateBeforeSave: false });

      res.json({
        message: 'Reset code generated (valid for 15 minutes).',
        demoResetCode: process.env.NODE_ENV !== 'production' ? rawToken : undefined,
      });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/reset-password',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required.'),
    body('code').trim().notEmpty().withMessage('Reset code is required.'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters.'),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const hashed = crypto.createHash('sha256').update(req.body.code.toUpperCase()).digest('hex');
      const user = await User.findOne({
        email: req.body.email,
        resetToken: hashed,
        resetTokenExpiry: { $gt: new Date() },
      }).select('+password +resetToken +resetTokenExpiry');

      if (!user) {
        return res.status(400).json({ message: 'Invalid or expired reset code.' });
      }

      user.password = req.body.newPassword;
      user.resetToken = null;
      user.resetTokenExpiry = null;
      user.sessionVersion += 1;
      await user.save();

      res.json({ message: 'Password updated successfully. You can now sign in.' });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/me', protect, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

router.put('/profile', protect, async (req, res, next) => {
  try {
    const allowed = ['name', 'currency', 'theme', 'avatar', 'privacySettings', 'notificationPreferences'];
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        req.user[key] = req.body[key];
      }
    }
    await req.user.save();
    res.json({ user: sanitizeUser(req.user) });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/change-password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters.'),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const user = await User.findById(req.user._id).select('+password');
      const ok = await user.comparePassword(req.body.currentPassword);
      if (!ok) {
        return res.status(400).json({ message: 'Current password is incorrect.' });
      }
      user.password = req.body.newPassword;
      user.sessionVersion += 1;
      await user.save();
      const token = signToken(user);
      res.json({ message: 'Password changed successfully.', token });
    } catch (error) {
      next(error);
    }
  }
);

router.post('/logout-all', protect, async (req, res, next) => {
  try {
    req.user.sessionVersion += 1;
    await req.user.save();
    res.json({ message: 'All active sessions have been signed out.' });
  } catch (error) {
    next(error);
  }
});

router.get('/export-data', protect, async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [incomes, expenses, budgets, goals, bills, notifications] = await Promise.all([
      Income.find({ userId }).lean(),
      Expense.find({ userId }).lean(),
      Budget.find({ userId }).lean(),
      SavingsGoal.find({ userId }).lean(),
      Bill.find({ userId }).lean(),
      Notification.find({ userId }).lean(),
    ]);

    res.json({
      exportedAt: new Date().toISOString(),
      profile: sanitizeUser(req.user),
      incomes,
      expenses,
      budgets,
      savingsGoals: goals,
      bills,
      notifications,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/account', protect, async (req, res, next) => {
  try {
    const userId = req.user._id;
    await Promise.all([
      Income.deleteMany({ userId }),
      Expense.deleteMany({ userId }),
      Budget.deleteMany({ userId }),
      SavingsGoal.deleteMany({ userId }),
      Bill.deleteMany({ userId }),
      Notification.deleteMany({ userId }),
      Feedback.deleteMany({ userId }),
      User.deleteOne({ _id: userId }),
    ]);
    res.json({ message: 'Your account and all personal records have been deleted.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
