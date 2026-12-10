const express = require('express');
const { body } = require('express-validator');
const SharedWallet = require('../models/SharedWallet');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');

const router = express.Router();
router.use(protect);

/**
 * Compute per-member net balance and minimal settlement transfers for a shared wallet.
 */
const computeWalletSettlements = (members = [], expenses = []) => {
  const balances = {};
  for (const m of members) balances[m] = 0;

  for (const exp of expenses) {
    const group = exp.participants?.length ? exp.participants : members;
    if (!group.length) continue;
    const share = Number(exp.amount || 0) / group.length;
    balances[exp.paidBy] = (balances[exp.paidBy] || 0) + Number(exp.amount || 0);
    for (const p of group) {
      balances[p] = (balances[p] || 0) - share;
    }
  }

  const debtors = [];
  const creditors = [];
  for (const [name, bal] of Object.entries(balances)) {
    const rounded = Math.round(bal * 100) / 100;
    if (rounded < -0.5) debtors.push({ name, amount: Math.abs(rounded) });
    else if (rounded > 0.5) creditors.push({ name, amount: rounded });
  }

  const settlements = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amount, creditors[j].amount);
    settlements.push({
      from: debtors[i].name,
      to: creditors[j].name,
      amount: Math.round(pay),
    });
    debtors[i].amount -= pay;
    creditors[j].amount -= pay;
    if (debtors[i].amount <= 0.5) i += 1;
    if (creditors[j].amount <= 0.5) j += 1;
  }

  return { balances, settlements };
};

router.get('/', async (req, res, next) => {
  try {
    const wallets = await SharedWallet.find({ ownerId: req.user._id }).sort({ createdAt: -1 }).lean();
    const enriched = wallets.map((w) => ({
      ...w,
      ...computeWalletSettlements(w.members, w.expenses),
    }));
    res.json(enriched);
  } catch (error) {
    next(error);
  }
});

router.post(
  '/',
  [body('name').trim().notEmpty().withMessage('Wallet name is required.')],
  validateRequest,
  async (req, res, next) => {
    try {
      const members = Array.isArray(req.body.members) && req.body.members.length
        ? req.body.members
        : [req.user.name || 'You'];
      const wallet = await SharedWallet.create({
        ownerId: req.user._id,
        name: req.body.name,
        members,
        expenses: [],
      });
      res.status(201).json(wallet);
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/:id/expenses',
  [
    body('title').trim().notEmpty().withMessage('Expense title is required.'),
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0.'),
    body('paidBy').trim().notEmpty().withMessage('Payer name is required.'),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const wallet = await SharedWallet.findOne({ _id: req.params.id, ownerId: req.user._id });
      if (!wallet) return res.status(404).json({ message: 'Shared wallet not found.' });

      wallet.expenses.unshift({
        title: req.body.title,
        amount: Number(req.body.amount),
        paidBy: req.body.paidBy,
        participants: req.body.participants?.length ? req.body.participants : wallet.members,
        category: req.body.category || 'Other',
        date: req.body.date || new Date(),
      });
      await wallet.save();

      res.status(201).json({
        ...wallet.toObject(),
        ...computeWalletSettlements(wallet.members, wallet.expenses),
      });
    } catch (error) {
      next(error);
    }
  }
);

router.delete('/:id', async (req, res, next) => {
  try {
    const wallet = await SharedWallet.findOneAndDelete({ _id: req.params.id, ownerId: req.user._id });
    if (!wallet) return res.status(404).json({ message: 'Shared wallet not found.' });
    res.json({ message: 'Shared wallet deleted.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
module.exports.computeWalletSettlements = computeWalletSettlements;
