const express = require('express');
const { body } = require('express-validator');
const Investment = require('../models/Investment');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');

const router = express.Router();
router.use(protect);

/**
 * Project future SIP corpus using monthly compounding.
 */
const projectSipFutureValue = (monthlySip, annualRate, years) => {
  const p = Number(monthlySip || 0);
  const r = Number(annualRate || 0) / 12 / 100;
  const n = Math.max(1, Number(years || 1) * 12);
  if (p <= 0) return 0;
  if (r === 0) return Math.round(p * n);
  const fv = p * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
  return Math.round(fv);
};

router.get('/', async (req, res, next) => {
  try {
    const items = await Investment.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
    const totalInvested = items.reduce((s, i) => s + Number(i.investedAmount || 0), 0);
    const totalCurrentValue = items.reduce((s, i) => s + Number(i.currentValue || 0), 0);
    const totalMonthlySip = items.reduce((s, i) => s + Number(i.monthlySip || 0), 0);

    res.json({
      items,
      summary: {
        totalInvested,
        totalCurrentValue,
        totalGain: totalCurrentValue - totalInvested,
        gainPercent: totalInvested > 0 ? Number((((totalCurrentValue - totalInvested) / totalInvested) * 100).toFixed(2)) : 0,
        totalMonthlySip,
        projected5YrSipValue: projectSipFutureValue(totalMonthlySip, 12, 5),
        projected10YrSipValue: projectSipFutureValue(totalMonthlySip, 12, 10),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Investment name is required.'),
    body('investedAmount').isFloat({ min: 0 }).withMessage('Invested amount must be 0 or higher.'),
    body('currentValue').isFloat({ min: 0 }).withMessage('Current value must be 0 or higher.'),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const item = await Investment.create({ ...req.body, userId: req.user._id });
      res.status(201).json(item);
    } catch (error) {
      next(error);
    }
  }
);

router.put('/:id', async (req, res, next) => {
  try {
    const item = await Investment.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ message: 'Investment not found.' });
    res.json(item);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const item = await Investment.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!item) return res.status(404).json({ message: 'Investment not found.' });
    res.json({ message: 'Investment deleted.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
module.exports.projectSipFutureValue = projectSipFutureValue;
