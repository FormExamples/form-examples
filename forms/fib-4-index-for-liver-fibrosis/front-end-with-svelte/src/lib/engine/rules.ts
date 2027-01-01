import type { AssessmentData, FiredRule } from './types.js';

// FIB-4 Index for Liver Fibrosis (Sterling et al., Hepatology 2006)
// Formula: FIB-4 = (Age [years] * AST [U/L]) / (Platelets [10^9/L] * sqrt(ALT [U/L]))
// Age-adjusted low-risk cutoff: < 1.30 (age < 65) or < 2.00 (age >= 65); high-risk > 2.67 (MASLD) / > 3.25 (viral).
// Thresholds are compared on the unrounded value: the shown value gains decimals
// until it falls on the same side of each one.
function showFib4(exact: number, lowCutoff: number): number {
  const sides = (x: number) => [x > 2.67, x >= lowCutoff].join();
  let scale = 100;
  while (scale < 1e6 && sides(Math.round(exact * scale) / scale) !== sides(exact)) scale *= 10;
  return Math.round(exact * scale) / scale;
}

export function evaluateFib4(data: Partial<AssessmentData>) {
  const d = data || {};
  const labs = d.labs || ({} as Partial<AssessmentData['labs']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const age = labs.ageYears;
  const ast = labs.astUL;
  const alt = labs.altUL;
  const plt = labs.platelets10e9L;

  if (age === null || age === undefined || age <= 0) missingItems.push('age (years)');
  if (ast === null || ast === undefined || ast <= 0) missingItems.push('AST (U/L)');
  if (alt === null || alt === undefined || alt <= 0) missingItems.push('ALT (U/L)');
  if (plt === null || plt === undefined || plt <= 0) missingItems.push('platelets (10^9/L)');

  if (missingItems.length > 0) {
    return { fib4: null, age, lowCutoff: 1.3, firedRules, missingItems };
  }

  const raw = (Number(age) * Number(ast)) / (Number(plt) * Math.sqrt(Number(alt)));
  const lowCutoff = Number(age) >= 65 ? 2.0 : 1.3;
  const fib4 = showFib4(Number(raw.toFixed(9)), lowCutoff);

  if (fib4 > 2.67) {
    firedRules.push({
      id: 'R-FIB4-HIGH-01',
      instrument: 'fib-4',
      points: 3,
      band: 'high-risk-fibrosis',
      category: 'fibrosis',
      description: `FIB-4 = ${fib4} (> 2.67) — high probability of advanced liver fibrosis (F3–F4).`
    });
  } else if (fib4 >= lowCutoff) {
    firedRules.push({
      id: 'R-FIB4-INDET-01',
      instrument: 'fib-4',
      points: 1,
      band: 'indeterminate',
      category: 'fibrosis',
      description: `FIB-4 = ${fib4} (${lowCutoff}–2.67) — indeterminate risk; second-tier testing (ELF / FibroScan) advised.`
    });
  } else {
    firedRules.push({
      id: 'R-FIB4-LOW-01',
      instrument: 'fib-4',
      points: 0,
      band: 'low-risk-fibrosis',
      category: 'fibrosis',
      description: `FIB-4 = ${fib4} (< ${lowCutoff}) — low probability of advanced fibrosis.`
    });
  }

  return { fib4, age: Number(age), lowCutoff, firedRules, missingItems };
}
