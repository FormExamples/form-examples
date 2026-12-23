import type { AssessmentData, CFSScore, FiredRule } from './types';
import {
  cfsScoreLabel,
  countADLsNeedingHelp,
  countDependentADLs,
  countIADLsNeedingHelp
} from './utils';

/**
 * The Clinical Frailty Scale (CFS, version 2.0) is a clinician's overall judgement. It has
 * no formula: falls, medicines, cognition, nutrition and comorbidities are not added up
 * into a score. This form records the score and raises flags for the other findings.
 *
 * Source: Rockwood K, et al. CMAJ 2005;173(5):489-495; version 2.0, Dalhousie University.
 */
export function recordedCFS(data: AssessmentData): FiredRule[] {
  const answer = Number(data.functionalAssessment.clinicalFrailtyScale || 0);
  if (!Number.isInteger(answer) || answer < 1 || answer > 9) return [];
  const score = answer as CFSScore;
  return [
    {
      id: `CFS-${score}`,
      domain: 'Clinical judgement',
      description: `${cfsScoreLabel(score)}, recorded by the clinician`,
      score
    }
  ];
}

/**
 * The lowest CFS score whose published description fits the recorded daily activities. It
 * only checks the clinician's score; it never replaces it.
 */
export function lowestFittingCFS(data: AssessmentData): { score: CFSScore; reason: string } | null {
  const activities = data.functionalAssessment;
  if (countDependentADLs(activities) === 5) {
    return { score: 7, reason: 'completely dependent for personal care' };
  }
  if (countADLsNeedingHelp(activities) > 0) {
    return { score: 6, reason: 'needs help with personal care' };
  }
  if (countIADLsNeedingHelp(activities) > 0) {
    return { score: 5, reason: 'needs help with household tasks, money or medicines' };
  }
  return null;
}
