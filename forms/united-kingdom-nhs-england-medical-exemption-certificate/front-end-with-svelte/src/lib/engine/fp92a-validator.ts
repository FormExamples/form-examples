import type { EligibilityResult, Fp92aApplication, Outcome, RedirectTarget } from './types';
import { missingItems } from './completeness';
import { conditionsWithStatus } from './condition-status';
import { fp92aRules } from './fp92a-rules';
import { detectAdditionalFlags } from './flagged-issues';
import { addYears, ageInYears, priorityOrder } from './utils';

/** Certificates last five years. */
const VALIDITY_YEARS = 5;

/** Decide eligibility for a medical exemption certificate (spec/index.md section 3). */
export function evaluateFp92a(data: Fp92aApplication): EligibilityResult {
  const firedRules = fp92aRules
    .filter((rule) => rule.evaluate(data))
    .map(({ id, category, priority, message }) => ({ id, category, priority, message }))
    .sort((a, b) => priorityOrder(a.priority) - priorityOrder(b.priority));

  const eligibleConditions = conditionsWithStatus(data, 'confirmed');
  const needsDetail = conditionsWithStatus(data, 'needs-detail');
  const missing = missingItems(data);

  const redirects = firedRules.filter((r) => r.category === 'redirect');
  let redirectTo: RedirectTarget = '';
  if (redirects.some((r) => r.id === 'FP92A-REDIRECT-PREGNANCY')) redirectTo = 'FW8';
  else if (redirects.length > 0) redirectTo = 'age-exemption';

  let outcome: Outcome;
  if (redirectTo !== '') {
    outcome = 'ineligible';
  } else if (eligibleConditions.length > 0) {
    // One confirmed condition is enough, whatever else was selected, but an
    // unsigned or unfinished application is never called eligible.
    outcome = missing.length === 0 ? 'eligible' : '';
  } else if (needsDetail.length > 0) {
    outcome = 'requires-clarification';
  } else if (data.conditions.length > 0) {
    outcome = 'ineligible';
  } else {
    // Nothing selected means "none of them" only on a finished application.
    outcome = missing.length === 0 ? 'ineligible' : '';
  }

  return {
    outcome,
    eligibleConditions,
    missingItems: missing,
    firedRules,
    additionalFlags: detectAdditionalFlags(data),
    validFrom: outcome === 'eligible' ? data.completedDate : '',
    validUntil: outcome === 'eligible' ? addYears(data.completedDate, VALIDITY_YEARS) : '',
    redirectTo,
    ageYears: ageInYears(data.patientBirthDate)
  };
}
