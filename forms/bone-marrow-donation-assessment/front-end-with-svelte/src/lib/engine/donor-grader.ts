import type {
  AdditionalFlag,
  AssessmentData,
  Eligibility,
  FiredRule,
  GradingResult,
  RiskLevel
} from './types.js';
import { unansweredItems } from './completeness.js';
import { donorRules } from './donor-rules.js';
import { detectAdditionalFlags } from './flagged-issues.js';
import { eligibilityLabel } from './utils.js';

/** Overall risk from the worst rule grade: 4 critical, 3 high, 2 moderate, otherwise low. */
function riskFromRules(firedRules: FiredRule[]): RiskLevel {
  const worst = firedRules.reduce((max, r) => Math.max(max, r.grade), 0);
  if (worst >= 4) return 'critical';
  if (worst === 3) return 'high';
  return worst === 2 ? 'moderate' : 'low';
}

const SUGGESTED: Record<RiskLevel, Eligibility> = {
  low: 'suitable',
  moderate: 'conditionally-suitable',
  high: 'conditionally-suitable',
  critical: 'unsuitable'
};

const CAUTION: Eligibility[] = ['suitable', 'conditionally-suitable', 'unsuitable'];

/**
 * Donor eligibility and risk. "Suitable" and "low" need every scored answer; a worse
 * finding is reported at once. The assessor's own decision is shown when there is one,
 * and the engine's suggestion stays beside it.
 */
export function gradeDonor(data: AssessmentData): GradingResult {
  const firedRules: FiredRule[] = donorRules
    .filter((rule) => rule.evaluate(data))
    .map(({ id, category, description, grade }) => ({ id, category, description, grade }));
  const missingItems = unansweredItems(data);
  const risk = riskFromRules(firedRules);
  const withheld = risk === 'low' && missingItems.length > 0;
  const suggestedEligibility: Eligibility | '' = withheld ? '' : SUGGESTED[risk];
  const decision = data.consentEligibility.eligibilityDecision;

  const additionalFlags: AdditionalFlag[] = detectAdditionalFlags(data);
  if (
    decision !== '' &&
    suggestedEligibility !== '' &&
    CAUTION.indexOf(decision) < CAUTION.indexOf(suggestedEligibility)
  ) {
    additionalFlags.unshift({
      id: 'FLAG-CE-005',
      category: 'Eligibility',
      message: `Assessor recorded ${eligibilityLabel(decision)} but the findings suggest ${eligibilityLabel(suggestedEligibility)} — review before clearing the donor.`,
      priority: 'high'
    });
  }

  return {
    eligibility: decision || suggestedEligibility,
    suggestedEligibility,
    overallRisk: withheld ? '' : risk,
    // "Critical" cannot get worse, so it is never provisional.
    provisional: missingItems.length > 0 && !withheld && risk !== 'critical',
    missingItems,
    hlaMatchLevel: data.donorRegistrationHlaTyping.hlaMatchLevel,
    collectionMethod: data.collectionMethodAssessment.finalCollectionMethod,
    firedRules,
    additionalFlags
  };
}
