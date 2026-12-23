import { ageOutsideQrisk3, missingQrisk3Items } from './qrisk3-inputs.js';
import { evaluateRules } from './risk-rules.js';

// Heart Health Check grading. Pure functions, no side effects. Mirrors
// `src/lib/engine/risk-grader.ts` in the Svelte front end.

/**
 * The state of the record and the findings. The percentage, category and heart age
 * are always withheld, because this form does not calculate QRISK3; the fields stay
 * so that a stored record keeps its shape.
 *
 * @param {import('./types.js').AssessmentData} data
 */
function calculateRisk(data) {
  const missingItems = missingQrisk3Items(data);
  const complete = missingItems.length === 0 ? 'complete' : 'incomplete';
  return {
    riskCategory: '',
    tenYearRiskPercent: null,
    heartAge: null,
    inputStatus: ageOutsideQrisk3(data) ? 'not-eligible' : complete,
    missingItems,
    firedRules: evaluateRules(data)
  };
}

export { calculateRisk };
