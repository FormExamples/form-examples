import type { AssessmentData, DomainScore, Severity, GradingResult } from './types';
import { dyslexiaRules } from './dyslexia-rules';
import { scoreSeverity, maxSeverity } from './utils';
import { detectAdditionalFlags } from './flagged-issues';

/**
 * Pure function: evaluates the dyslexia battery against the supplied data.
 *
 * The overall severity is driven by the lowest non-null standardised score
 * (the most-impaired domain), matching the per-domain rules. While a
 * score is missing, 'none' is withheld as '' and a raised severity is provisional.
 */
export function gradeDyslexia(data: AssessmentData): GradingResult {
  const domainScores: DomainScore[] = [];
  let overall: Severity = '';
  let lowestScore: number | null = null;
  let answeredCount = 0;

  for (const rule of dyslexiaRules) {
    let score: number | null = null;
    try {
      score = rule.evaluate(data);
    } catch (e) {
      console.warn(`Dyslexia rule ${rule.id} evaluation failed:`, e);
    }
    const severity = scoreSeverity(score);
    domainScores.push({
      id: rule.id,
      category: rule.category,
      description: rule.description,
      score: score === undefined ? null : score,
      severity
    });
    if (score !== null && score !== undefined && !Number.isNaN(score)) {
      answeredCount++;
      overall = maxSeverity(overall, severity);
      if (lowestScore === null || score < lowestScore) {
        lowestScore = score;
      }
    }
  }

  // "No dyslexia" means every score is within normal limits, so it waits for all
  // of them; a raised severity stands, and a missing score could still raise it.
  const complete = answeredCount === dyslexiaRules.length;
  if (!complete && overall === 'none') overall = '';
  const provisional = !complete && overall !== '' && overall !== 'severe';

  return {
    overallSeverity: overall,
    provisional,
    lowestScore,
    answeredCount,
    domainScores,
    additionalFlags: detectAdditionalFlags(data),
    timestamp: new Date().toISOString()
  };
}
