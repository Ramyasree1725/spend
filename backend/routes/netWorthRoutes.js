const express = require('express');
const { body } = require('express-validator');
const NetWorthItem = require('../models/NetWorthItem');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');

const router = express.Router();
router.use(protect);

const summarizeNetWorth = (items = []) => {
  const totalAssets = items
    .filter((i) => i.kind === 'asset')
    .reduce((s, i) => s + Number(i.amount || 0), 0);
  const totalLiabilities = items
    .filter((i) => i.kind === 'liability')
    .reduce((s, i) => s + Number(i.amount || 0), 0);

  return {
    totalAssets,
    totalLiabilities,
    netWorth: totalAssets - totalLiabilities,
    debtToAssetRatio:
      totalAssets > 0 ? Number(((totalLiabilities / totalAssets) * 100).toFixed(1)) : 0,
  };
};

router.get('/', async (req, res, next) => {
  try {
    const items = await NetWorthItem.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({ items, summary: summarizeNetWorth(items) });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required.'),
    body('kind').isIn(['asset', 'liability']).withMessage('Kind must be asset or liability.'),
    body('amount').isFloat({ min: 0 }).withMessage('Amount must be 0 or greater.'),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const item = await NetWorthItem.create({ ...req.body, userId: req.user._id });
      res.status(201).json(item);
    } catch (error) {
      next(error);
    }
  }
);

router.delete('/:id', async (req, res, next) => {
  try {
    const item = await NetWorthItem.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!item) return res.status(404).json({ message: 'Item not found.' });
    res.json({ message: 'Deleted.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
module.exports.summarizeNetWorth = summarizeNetWorth;
