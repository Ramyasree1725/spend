import { useMemo, useState } from 'react';
import { Calculator, Info } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { formatMoney } from '../utils/format';

const calcSlab = (income, slabs) => {
  let tax = 0;
  let prev = 0;
  for (const [cap, rate] of slabs) {
    if (income <= prev) break;
    const chunk = Math.min(income, cap) - prev;
    if (chunk > 0) tax += chunk * rate;
    prev = cap;
  }
  return Math.round(tax);
};

export default function TaxEstimator() {
  const [annualIncome, setAnnualIncome] = useState(1100000);
  const [sec80C, setSec80C] = useState(150000);
  const [sec80D, setSec80D] = useState(25000);
  const [hra, setHra] = useState(100000);

  const result = useMemo(() => {
    const gross = Math.max(0, Number(annualIncome || 0));
    const newTaxable = Math.max(0, gross - (gross > 0 ? 75000 : 0));
    const newBase =
      newTaxable <= 700000
        ? 0
        : calcSlab(newTaxable, [
            [300000, 0],
            [700000, 0.05],
            [1000000, 0.1],
            [1200000, 0.15],
            [1500000, 0.2],
            [Infinity, 0.3],
          ]);
    const newTax = Math.round(newBase * 1.04);

    const deductions =
      (gross > 0 ? 50000 : 0) +
      Math.min(150000, Number(sec80C || 0)) +
      Math.min(75000, Number(sec80D || 0)) +
      Number(hra || 0);
    const oldTaxable = Math.max(0, gross - deductions);
    const oldBase =
      oldTaxable <= 500000
        ? 0
        : calcSlab(oldTaxable, [
            [250000, 0],
            [500000, 0.05],
            [1000000, 0.2],
            [Infinity, 0.3],
          ]);
    const oldTax = Math.round(oldBase * 1.04);

    return {
      newTaxable,
      newTax,
      oldTaxable,
      oldTax,
      recommended: newTax <= oldTax ? 'New Regime' : 'Old Regime',
      savings: Math.abs(newTax - oldTax),
    };
  }, [annualIncome, sec80C, sec80D, hra]);

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Income Tax Regime Estimator</h1>
          <p className="text-sm text-slate-500">
            Educational Old vs New Regime comparison to help plan deductions and savings.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-violet-600" />
              <h2 className="text-base font-bold">Annual Income & Deductions</h2>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Gross Annual Income (₹)</label>
              <input
                type="number"
                min="0"
                value={annualIncome}
                onChange={(e) => setAnnualIncome(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Section 80C (Max ₹1,50,000)</label>
              <input
                type="number"
                min="0"
                value={sec80C}
                onChange={(e) => setSec80C(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Section 80D Health Insurance</label>
              <input
                type="number"
                min="0"
                value={sec80D}
                onChange={(e) => setSec80D(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">HRA Exemption</label>
              <input
                type="number"
                min="0"
                value={hra}
                onChange={(e) => setHra(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="glass-card p-5">
              <p className="text-xs font-semibold uppercase text-slate-500">New Regime Estimated Tax</p>
              <p className="mt-2 text-2xl font-bold text-violet-600">{formatMoney(result.newTax, 'INR')}</p>
              <p className="text-xs text-slate-500 mt-1">Taxable: {formatMoney(result.newTaxable, 'INR')}</p>
            </div>
            <div className="glass-card p-5">
              <p className="text-xs font-semibold uppercase text-slate-500">Old Regime Estimated Tax</p>
              <p className="mt-2 text-2xl font-bold text-blue-600">{formatMoney(result.oldTax, 'INR')}</p>
              <p className="text-xs text-slate-500 mt-1">Taxable: {formatMoney(result.oldTaxable, 'INR')}</p>
            </div>
            <div className="glass-card p-5 bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-800/40">
              <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                Lower Tax Option: {result.recommended} (Saves ~{formatMoney(result.savings, 'INR')})
              </p>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-1.5">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                Educational estimate only — verify rules with a certified tax advisor before filing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
