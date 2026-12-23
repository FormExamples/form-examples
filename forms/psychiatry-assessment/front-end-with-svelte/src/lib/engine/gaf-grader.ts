import type { AssessmentData, GAFScore, FiredRule, GradingResult } from './types';
import { gafRules } from './gaf-rules';
import { detectAdditionalFlags } from './flagged-issues';

/** The ten published GAF bands, by their lowest score. */
export function gafBandFor(score: GAFScore): string {
  if (score === null) return '';
  const low = Math.floor((score - 1) / 10) * 10 + 1;
  return `${low}-${low + 9}`;
}

/**
 * Records the clinician's GAF rating and lists the findings to weigh with it.
 *
 * The GAF is a clinician's judgement: symptom severity or functioning,
 * whichever is worse. It has no additive formula, so the score is never
 * computed here. A missing or out-of-range rating gives no score and no band
 * (the scale reserves 0 for "inadequate information").
 */
export function gradeGAF(data: AssessmentData): {
  gafScore: GAFScore;
  gafBand: string;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];

  for (const rule of gafRules) {
    try {
      if (rule.evaluate(data)) {
        firedRules.push({
          id: rule.id,
          domain: rule.domain,
          description: rule.description
        });
      }
    } catch (e) {
      // Rule evaluation failed - log for debugging but continue grading
      console.warn(`GAF rule ${rule.id} evaluation failed:`, e);
    }
  }

  const rated = data.globalFunctioning?.gafScore ?? null;
  const gafScore: GAFScore =
    rated !== null && Number.isInteger(rated) && rated >= 1 && rated <= 100 ? rated : null;

  return { gafScore, gafBand: gafBandFor(gafScore), firedRules };
}

/**
 * Full grading entry point: the recorded GAF, the findings to weigh with it, and
 * the safety-critical additional flags. Used by both the wizard report and the
 * clinician dashboard.
 */
export function gradeAssessment(data: AssessmentData): GradingResult {
  return {
    ...gradeGAF(data),
    additionalFlags: detectAdditionalFlags(data),
    timestamp: new Date().toISOString()
  };
}
