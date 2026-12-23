import type { AssessmentData, FiredRule, GradingResult, SeverityLevel } from './types';
import { snot22Rules } from './snot22-rules';
import { detectAdditionalFlags } from './flagged-issues';

/**
 * Classify a SNOT-22 total into a severity band.
 *
 * Severity bands (Toma and Hopkins, Rhinology 2016;54(2):129-133; 0-7 is the
 * range of adults without sinonasal disease, Gillett et al. 2009):
 *   0  - 7   -> Normal range
 *   8  - 20  -> Mild
 *   21 - 50  -> Moderate
 *   51 - 110 -> Severe
 */
export function classifySnot22Score(score: number): Exclude<SeverityLevel, ''> {
  if (score > 50) return 'severe';
  if (score > 20) return 'moderate';
  if (score >= 8) return 'mild';
  return 'normal';
}

/**
 * Pure function: sums the SNOT-22 items, classifies the result, and collects
 * red-flag clinician alerts. While an item is unanswered the total is null, and
 * a band is given only if the answers already reach it.
 */
export function calculateSnot22(data: AssessmentData): GradingResult {
  const firedRules: FiredRule[] = [];
  let partialScore = 0;
  let answeredCount = 0;

  for (const rule of snot22Rules) {
    try {
      const { score, answered } = rule.evaluate(data);
      if (answered) {
        answeredCount++;
        partialScore += score;
        firedRules.push({
          id: rule.id,
          category: rule.category,
          description: rule.description,
          score
        });
      }
    } catch (e) {
      // Rule evaluation failed - log for debugging but continue grading.
      console.warn(`SNOT-22 rule ${rule.id} evaluation failed:`, e);
    }
  }

  // Items only ever add to the total, so the sum so far is the lowest total still
  // possible. It can prove a raised band, but it cannot prove the normal range.
  const complete = answeredCount === snot22Rules.length;
  const lowestLevel = classifySnot22Score(partialScore);
  const totalScore = complete ? partialScore : null;
  const severityLevel: SeverityLevel = complete || lowestLevel !== 'normal' ? lowestLevel : '';
  const provisional = !complete && severityLevel !== '';
  const additionalFlags = detectAdditionalFlags(data);

  return {
    totalScore,
    partialScore,
    severityLevel,
    provisional,
    answeredCount,
    firedRules,
    additionalFlags,
    timestamp: new Date().toISOString()
  };
}
