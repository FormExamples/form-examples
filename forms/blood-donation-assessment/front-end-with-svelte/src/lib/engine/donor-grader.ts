import type { AssessmentData, EligibilityStatus, FiredRule, GradingResult } from './types';
import { dsgRules, missingScreeningAnswers } from './donor-rules';
import { detectAdditionalFlags } from './flagged-issues';
import { countAnswered } from './utils';

/**
 * Run all JPAC Donor Selection Guidelines (DSG) rules against the supplied
 * data and reduce them to an overall eligibility status.
 *
 * Status hierarchy (most severe wins):
 *   permanently-deferred  >  temporarily-deferred  >  eligible
 * '' (withheld) replaces eligible while a screening question is unanswered.
 */
export function gradeDonor(data: AssessmentData): {
  eligibilityStatus: EligibilityStatus;
  provisional: boolean;
  deferralWindow: string;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];

  for (const rule of dsgRules) {
    try {
      const fired = rule.evaluate(data);
      if (fired) firedRules.push(fired);
    } catch (e) {
      console.warn(`DSG rule ${rule.id} evaluation failed:`, e);
    }
  }

  let eligibilityStatus: EligibilityStatus = 'eligible';
  let deferralWindow = '';

  for (const r of firedRules) {
    if (r.status === 'permanently-deferred') {
      eligibilityStatus = 'permanently-deferred';
      deferralWindow = '';
      break;
    }
    if (r.status === 'temporarily-deferred') {
      eligibilityStatus = 'temporarily-deferred';
      // Keep the first temporary deferral window we see.
      if (!deferralWindow && r.deferralWindow) {
        deferralWindow = r.deferralWindow;
      }
    }
  }

  // A donor is eligible only when every screening question has been answered. A
  // temporary deferral already found could still turn out to be permanent.
  const incomplete = missingScreeningAnswers(data).length > 0;
  if (incomplete && eligibilityStatus === 'eligible') eligibilityStatus = '';
  const provisional = incomplete && eligibilityStatus === 'temporarily-deferred';

  return { eligibilityStatus, provisional, deferralWindow, firedRules };
}

/**
 * Pure function: grades the donor end-to-end. Returns the eligibility status,
 * the deferral window, every fired DSG rule, the clinician-facing flagged
 * issues, the answered-field count, and a timestamp.
 */
export function calculateDonorGrade(data: AssessmentData): GradingResult {
  const { eligibilityStatus, provisional, deferralWindow, firedRules } = gradeDonor(data);
  const additionalFlags = detectAdditionalFlags(data);

  return {
    eligibilityStatus,
    provisional,
    deferralWindow,
    firedRules,
    additionalFlags,
    answeredCount: countAnswered(data),
    timestamp: new Date().toISOString()
  };
}
