const { estimateIncomeTax } = require('../utils/taxEstimator');
const { parseBankCsvStatement } = require('../utils/csvImporter');
const { projectSipFutureValue } = require('../routes/investmentRoutes');

describe('Advanced Financial Utilities', () => {
  test('projectSipFutureValue compounds monthly SIP accurately', () => {
    const zeroRate = projectSipFutureValue(2000, 0, 5);
    expect(zeroRate).toBe(120000);

    const growth = projectSipFutureValue(5000, 12, 10);
    expect(growth).toBeGreaterThan(600000);
  });

  test('estimateIncomeTax compares Old vs New Regime and applies 7L rebate', () => {
    const lowIncome = estimateIncomeTax({ annualIncome: 650000 });
    expect(lowIncome.newRegime.estimatedTax).toBe(0);

    const highIncome = estimateIncomeTax({
      annualIncome: 1400000,
      section80C: 150000,
      section80D: 25000,
      hraExemption: 120000,
    });
    expect(highIncome.newRegime.estimatedTax).toBeGreaterThan(0);
    expect(highIncome.oldRegime.estimatedTax).toBeGreaterThan(0);
    expect(['New Regime', 'Old Regime']).toContain(highIncome.recommended);
  });

  test('parseBankCsvStatement parses expenses, income, and auto-categorizes', async () => {
    const csv = [
      'Date,Description,Amount,Type,PaymentType',
      '2026-12-01,"Bought fresh vegetables",450,Debit,UPI',
      '2026-12-02,"Freelance design payout",8500,Credit,NetBanking',
      '2026-12-03,"Metro card recharge",600,Debit,UPI',
    ].join('\n');

    const result = await parseBankCsvStatement(csv);
    expect(result.rows).toHaveLength(3);
    expect(result.rows[0].category).toBe('Food');
    expect(result.rows[1].txType).toBe('income');
    expect(result.rows[2].category).toBe('Travel');
  });
});
