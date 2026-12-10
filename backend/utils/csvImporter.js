const { categorizeExpense } = require('../services/aiService');

/**
 * Parse a simple CSV bank/UPI statement string into normalized income/expense objects.
 * Supports headers such as: Date, Description/Title, Amount, Type (optional), PaymentType (optional).
 */
const splitCsvLine = (line) => {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
};

const parseBankCsvStatement = async (csvText = '') => {
  const lines = String(csvText)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { rows: [], errors: ['CSV must contain a header row and at least one data row.'] };
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const idxDate = headers.findIndex((h) => h.includes('date'));
  const idxTitle = headers.findIndex((h) => h.includes('desc') || h.includes('title') || h.includes('narration'));
  const idxAmount = headers.findIndex((h) => h.includes('amount') || h.includes('debit') || h.includes('value'));
  const idxType = headers.findIndex((h) => h.includes('type'));
  const idxPay = headers.findIndex((h) => h.includes('payment') || h.includes('mode'));

  if (idxTitle === -1 || idxAmount === -1) {
    return {
      rows: [],
      errors: ['CSV headers must include Description/Title and Amount columns.'],
    };
  }

  const rows = [];
  const errors = [];

  for (let i = 1; i < lines.length; i += 1) {
    const cols = splitCsvLine(lines[i]);
    const rawTitle = cols[idxTitle] || '';
    const rawAmt = Number(String(cols[idxAmount] || '').replace(/[^0-9.-]/g, ''));

    if (!rawTitle || Number.isNaN(rawAmt) || rawAmt === 0) {
      errors.push(`Skipped line ${i + 1}: missing title or valid non-zero amount.`);
      continue;
    }

    const rawType = idxType >= 0 ? (cols[idxType] || '').toLowerCase() : '';
    const txType =
      rawType.includes('credit') || rawType.includes('income') ? 'income' : 'expense';

    const amount = Math.abs(rawAmt);
    const dateVal = idxDate >= 0 && cols[idxDate] ? new Date(cols[idxDate]) : new Date();
    const validDate = Number.isNaN(dateVal.getTime()) ? new Date() : dateVal;
    const predicted = txType === 'expense' ? await categorizeExpense(rawTitle) : { category: 'Salary' };

    rows.push({
      txType,
      title: rawTitle.slice(0, 120),
      amount,
      category: predicted.category || 'Other',
      paymentType: idxPay >= 0 && cols[idxPay] ? cols[idxPay] : 'UPI',
      date: validDate.toISOString().slice(0, 10),
    });
  }

  return { rows, errors };
};

module.exports = { parseBankCsvStatement, splitCsvLine };
