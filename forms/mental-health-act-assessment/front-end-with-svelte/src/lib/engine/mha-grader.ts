import type {
  AssessmentData,
  CompletenessStatus,
  CriterionResult,
  GradingResult,
  RecommendedSectionClass,
  RequiredSignatory,
  UrgencyClass
} from './types';
import { CRITERIA, nonEmpty, SIGNATORIES, sectionToClass, unansweredClassItems } from './mha-rules';
import { detectFlaggedIssues } from './flagged-issues';

/**
 * Mental Health Act legal-completeness grader. Pure functions: take a
 * `AssessmentData` object, classify the recommended section, look up that
 * class's required signatories and criteria (from `mha-rules.ts`), and derive
 * the completeness status and urgency (spec §4). It makes NO automated
 * detention decision; the prescribed statutory forms remain the definitive
 * legal record.
 *
 * Algorithm (spec §4):
 *   recommendedSectionClass = sectionToClass(recommendedSection)
 *   requiredSignatories     = SIGNATORIES[class] evaluated present/absent
 *   criteriaSummary         = CRITERIA[class] evaluated met/not-met + evidence
 *   completenessStatus:
 *     class != 'none' : 'valid' when EVERY required signatory is present AND
 *                        EVERY required criterion is 'met' with non-empty
 *                        evidence; else 'incomplete'.
 *     class == 'none' : 'valid' when outcome is a resolved value
 *                        (informal-admission / community / no-action);
 *                        else 'incomplete'.
 *   urgencyClass:
 *     'emergency' when class in {s4, s5-2, s5-4, s136} OR riskImminence=='imminent'
 *     'urgent'    when class in {s2, s3}
 *     ''          when the section or the risk imminence is unanswered
 *     'routine'   otherwise
 */

/** Build the required-signatory checklist for the recommended section. */
export function evaluateSignatories(
  data: AssessmentData,
  cls: RecommendedSectionClass
): RequiredSignatory[] {
  const slots = SIGNATORIES[cls] || [];
  return slots.map((slot) => ({
    role: slot.role,
    label: slot.label,
    present: slot.present(data) === true
  }));
}

/** Build the required-criteria summary for the recommended section. */
export function evaluateCriteria(
  data: AssessmentData,
  cls: RecommendedSectionClass
): CriterionResult[] {
  const slots = CRITERIA[cls] || [];
  return slots.map((slot) => {
    const status = slot.status(data);
    return {
      criterion: slot.criterion,
      label: slot.label,
      status: status || '',
      evidencePresent: nonEmpty(slot.evidence(data))
    };
  });
}

/** Derive the completeness status (spec §4 step 4). */
export function deriveCompleteness(
  data: AssessmentData,
  cls: RecommendedSectionClass,
  signatories: RequiredSignatory[],
  criteria: CriterionResult[]
): CompletenessStatus {
  if (cls === '') return 'incomplete';
  if (cls === 'none') {
    const outcome = data.recommendation.outcome;
    const resolved =
      outcome === 'informal-admission' || outcome === 'community' || outcome === 'no-action';
    return resolved ? 'valid' : 'incomplete';
  }
  const allSignatoriesPresent = signatories.every((s) => s.present);
  const allCriteriaMet = criteria.every((c) => c.status === 'met' && c.evidencePresent);
  return allSignatoriesPresent && allCriteriaMet ? 'valid' : 'incomplete';
}

/** Derive the urgency class (spec §4 step 5). */
export function deriveUrgency(data: AssessmentData, cls: RecommendedSectionClass): UrgencyClass {
  const emergencyClasses: RecommendedSectionClass[] = [
    'section-4',
    'section-5-2',
    'section-5-4',
    'section-136'
  ];
  if (emergencyClasses.indexOf(cls) !== -1 || data.risk.riskImminence === 'imminent') {
    return 'emergency';
  }
  if (cls === 'section-2' || cls === 'section-3') return 'urgent';
  // Routine means no detaining section and a risk that is known not to be imminent.
  return unansweredClassItems(data).length > 0 ? '' : 'routine';
}

/**
 * Compute the full legal-completeness grade for the supplied assessment. This
 * validates documentation and classifies only — it does NOT decide whether to
 * detain.
 */
export function gradeMentalHealthActAssessment(data: AssessmentData): GradingResult {
  const recommendedSectionClass = sectionToClass(data.recommendation.recommendedSection);
  const requiredSignatories = evaluateSignatories(data, recommendedSectionClass);
  const criteriaSummary = evaluateCriteria(data, recommendedSectionClass);
  const completenessStatus = deriveCompleteness(
    data,
    recommendedSectionClass,
    requiredSignatories,
    criteriaSummary
  );
  const urgencyClass = deriveUrgency(data, recommendedSectionClass);
  const provisional = urgencyClass === 'urgent' && unansweredClassItems(data).length > 0;
  const flaggedIssues = detectFlaggedIssues(
    data,
    recommendedSectionClass,
    completenessStatus === 'incomplete'
  );

  return {
    completenessStatus,
    recommendedSectionClass,
    urgencyClass,
    provisional,
    requiredSignatories,
    criteriaSummary,
    flaggedIssues,
    timestamp: new Date().toISOString()
  };
}
