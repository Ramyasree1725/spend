const express = require('express');
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const { protect } = require('../middleware/auth');
const { estimateIncomeTax } = require('../utils/taxEstimator');
const { parseBankCsvStatement } = require('../utils/csvImporter');

const router = express.Router();
router.use(protect);

router.post('/tax-estimate', (req, res) => {
  const result = estimateIncomeTax(req.body || {});
  res.json(result);
});

router.post('/import-csv/preview', async (req, res, next) => {
  try {
    const parsed = await parseBankCsvStatement(req.body.csv || '');
    res.json(parsed);
  } catch (error) {
    next(error);
  }
});

router.post('/import-csv/commit', async (req, res, next) => {
  try {
    const { rows } = await parseBankCsvStatement(req.body.csv || '');
    const expensesToInsert = [];
    const incomesToInsert = [];

    for (const r of rows) {
      if (r.txType === 'income') {
        incomesToInsert.push({
          userId: req.user._id,
          title: r.title,
          amount: r.amount,
          category: 'Other Income',
          date: r.date,
          description: 'Imported via CSV',
        });
      } else {
        expensesToInsert.push({
          userId: req.user._id,
          title: r.title,
          amount: r.amount,
          category: r.category,
          paymentType: ['UPI', 'Card', 'Cash', 'NetBanking'].includes(r.paymentType) ? r.paymentType : 'UPI',
          date: r.date,
          description: 'Imported via CSV',
        });
      }
    }

    if (expensesToInsert.length) await Expense.insertMany(expensesToInsert);
    if (incomesToInsert.length) await Income.insertMany(incomesToInsert);

    res.status(201).json({
      importedExpenses: expensesToInsert.length,
      importedIncomes: incomesToInsert.length,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
