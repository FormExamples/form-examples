import type { AssessmentData, FiredRule, GradingResult } from './types';
import { nihssRules } from './nihss-rules';
import { detectAdditionalFlags } from './flagged-issues';
import { nihssSeverityLabel } from './utils';

/**
 * Pure function: evaluates all NIHSS items against patient data.
 * Returns the total NIHSS score (0-42) and individual item scores.
 * NIHSS 0 = no stroke symptoms, 42 = maximum severity.
 */
export function calculateNIHSS(data: AssessmentData): {
  nihssScore: number | null;
  minimumScore: number;
  nihssSeverity: string;
  provisional: boolean;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];
  let minimumScore = 0;
  let complete = true;

  for (const rule of nihssRules) {
    const score = rule.evaluate(data);
    // null means not scored: a blank item is never read as 0.
    if (score === null) {
      complete = false;
      continue;
    }
    minimumScore += score;
    if (score > 0) {
      firedRules.push({
        id: rule.id,
        category: rule.category,
        description: rule.description,
        score
      });
    }
  }

  // "No stroke symptoms" needs all 15 items; a higher band shows as soon as it is
  // reached, and only the highest cannot be raised by the rest.
  const nihssScore = complete ? minimumScore : null;
  const nihssSeverity = complete || minimumScore > 0 ? nihssSeverityLabel(minimumScore) : '';
  const provisional = !complete && minimumScore > 0 && minimumScore <= 20;

  return { nihssScore, minimumScore, nihssSeverity, provisional, firedRules };
}

/**
 * Full grading entry point: computes the NIHSS score and severity, the fired
 * item rules, and the safety-critical additional flags, returning the complete
 * {@link GradingResult} shared by the wizard, report, and dashboard.
 */
export function gradeAssessment(data: AssessmentData): GradingResult {
  return {
    ...calculateNIHSS(data),
    additionalFlags: detectAdditionalFlags(data),
    timestamp: new Date().toISOString()
  };
}
