/**
 * Educational Indian Income Tax Estimator (Old vs New Regime comparison).
 * Intended purely as an educational planning tool — not official tax advice.
 */

const computeSlabTax = (taxableIncome, slabs) => {
  let tax = 0;
  let prevCap = 0;
  for (const [cap, rate] of slabs) {
    if (taxableIncome <= prevCap) break;
    const chunk = Math.min(taxableIncome, cap) - prevCap;
    if (chunk > 0) tax += chunk * rate;
    prevCap = cap;
  }
  return Math.round(tax);
};

const estimateIncomeTax = ({
  annualIncome = 0,
  section80C = 0,
  section80D = 0,
  hraExemption = 0,
}) => {
  const gross = Math.max(0, Number(annualIncome || 0));

  // New Regime (with standard deduction 75,000)
  const newStdDeduction = gross > 0 ? 75000 : 0;
  const newTaxable = Math.max(0, gross - newStdDeduction);
  const newSlabs = [
    [300000, 0],
    [700000, 0.05],
    [1000000, 0.1],
    [1200000, 0.15],
    [1500000, 0.2],
    [Infinity, 0.3],
  ];
  let newBaseTax = newTaxable <= 700000 ? 0 : computeSlabTax(newTaxable, newSlabs);
  const newTotalTax = Math.round(newBaseTax * 1.04); // 4% cess

  // Old Regime (with standard deduction 50,000 + 80C cap 1.5L + 80D + HRA)
  const oldStdDeduction = gross > 0 ? 50000 : 0;
  const capped80C = Math.min(150000, Math.max(0, Number(section80C || 0)));
  const capped80D = Math.min(75000, Math.max(0, Number(section80D || 0)));
  const cappedHRA = Math.max(0, Number(hraExemption || 0));
  const oldTaxable = Math.max(0, gross - oldStdDeduction - capped80C - capped80D - cappedHRA);
  const oldSlabs = [
    [250000, 0],
    [500000, 0.05],
    [1000000, 0.2],
    [Infinity, 0.3],
  ];
  let oldBaseTax = oldTaxable <= 500000 ? 0 : computeSlabTax(oldTaxable, oldSlabs);
  const oldTotalTax = Math.round(oldBaseTax * 1.04);

  const recommended = newTotalTax <= oldTotalTax ? 'New Regime' : 'Old Regime';
  const potentialSavings = Math.abs(newTotalTax - oldTotalTax);

  return {
    annualIncome: gross,
    newRegime: { taxableIncome: newTaxable, estimatedTax: newTotalTax },
    oldRegime: {
      taxableIncome: oldTaxable,
      deductionsUsed: oldStdDeduction + capped80C + capped80D + cappedHRA,
      estimatedTax: oldTotalTax,
    },
    recommended,
    potentialSavings,
    disclaimer: 'Educational estimate only — consult a qualified tax professional before filing.',
  };
};

module.exports = { estimateIncomeTax, computeSlabTax };
