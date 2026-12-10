const { computeWalletSettlements } = require('../routes/walletRoutes');
const { summarizeNetWorth } = require('../routes/netWorthRoutes');
const { advanceNextRunDate } = require('../routes/recurringRoutes');

describe('Wallet, Net Worth & Recurring Automation Helpers', () => {
  test('computeWalletSettlements calculates balances and minimal settlements', () => {
    const members = ['Ananya', 'Rahul', 'Priya'];
    const expenses = [
      { title: 'Dinner', amount: 3000, paidBy: 'Ananya', participants: members },
    ];
    const { balances, settlements } = computeWalletSettlements(members, expenses);
    expect(balances.Ananya).toBe(2000);
    expect(balances.Rahul).toBe(-1000);
    expect(balances.Priya).toBe(-1000);
    expect(settlements).toHaveLength(2);
    expect(settlements[0]).toEqual({ from: 'Rahul', to: 'Ananya', amount: 1000 });
  });

  test('summarizeNetWorth calculates assets, liabilities, and debt ratio', () => {
    const items = [
      { kind: 'asset', amount: 100000 },
      { kind: 'asset', amount: 50000 },
      { kind: 'liability', amount: 30000 },
    ];
    const summary = summarizeNetWorth(items);
    expect(summary.totalAssets).toBe(150000);
    expect(summary.totalLiabilities).toBe(30000);
    expect(summary.netWorth).toBe(120000);
    expect(summary.debtToAssetRatio).toBe(20);
  });

  test('advanceNextRunDate moves weekly, monthly, and yearly dates properly', () => {
    const base = new Date('2026-12-01T00:00:00Z');
    expect(advanceNextRunDate(base, 'weekly').toISOString().slice(0, 10)).toBe('2026-12-08');
    expect(advanceNextRunDate(base, 'monthly').getUTCMonth()).toBe(0); // January 2027
    expect(advanceNextRunDate(base, 'yearly').getUTCFullYear()).toBe(2027);
  });
});
