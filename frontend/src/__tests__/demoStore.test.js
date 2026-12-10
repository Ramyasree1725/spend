import { describe, expect, it } from 'vitest';
import { demoAnalyze, demoCategorize, demoChat, demoPredictions, loadDemoState } from '../services/demoStore';
import { formatMoney } from '../utils/format';

describe('SmartSpend Frontend Utilities & Demo ML Engine', () => {
  it('formats INR, USD, and EUR currency values cleanly', () => {
    expect(formatMoney(15000, 'INR')).toBe('₹15,000');
    expect(formatMoney(1200, 'USD')).toBe('$1,200');
    expect(formatMoney(500, 'EUR')).toBe('€500');
  });

  it('categorizes expense descriptions accurately', () => {
    expect(demoCategorize('Organic vegetables and milk').category).toBe('Food');
    expect(demoCategorize('Metro train pass').category).toBe('Travel');
    expect(demoCategorize('Electricity bill online').category).toBe('Bills');
  });

  it('produces breakdown, anomalies, and suggestions from state', () => {
    const state = loadDemoState();
    const analysis = demoAnalyze(state.expenses, state.budgets[0].categories, 50000);
    expect(analysis.highestCategory).toBeTruthy();
    expect(analysis.suggestions.length).toBeGreaterThan(0);

    const pred = demoPredictions(state.expenses);
    expect(pred.prediction.predictedAmount).toBeGreaterThan(0);

    const reply = demoChat('What are my highest expenses?', state);
    expect(reply.length).toBeGreaterThan(10);
  });
});
