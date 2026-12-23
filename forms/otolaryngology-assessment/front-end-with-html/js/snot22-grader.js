import { snot22Rules } from './snot22-rules.js';

// SNOT-22 grader. Pure functions: take an `AssessmentData`, return total
// (0-110), severity level, answered count, and per-question audit trail.
//
// Severity bands (Toma and Hopkins, Rhinology 2016;54(2):129-133; 0-7 is the
// range of adults without sinonasal disease, Gillett et al. 2009):
//   0  - 7   -> Normal range
//   8  - 20  -> Mild
//   21 - 50  -> Moderate
//   51 - 110 -> Severe

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').FiredRule} FiredRule
 * @typedef {import('./types.js').SeverityLevel} SeverityLevel
 */

/** @returns {SeverityLevel} */
function classifySnot22Score(score) {
  if (score > 50) return 'severe';
  if (score > 20) return 'moderate';
  if (score >= 8) return 'mild';
  return 'normal';
}

function severityLabel(level) {
  switch (level) {
    case 'severe': return 'Severe — significant impact';
    case 'moderate': return 'Moderate — targeted management advised';
    case 'mild': return 'Mild — some impact';
    case 'normal': return 'Normal range — as in adults without sinonasal disease';
    default: return '';
  }
}

function severityClass(level) {
  switch (level) {
    case 'severe': return 'severity-severe';
    case 'moderate': return 'severity-moderate';
    case 'mild':
    case 'normal': return 'severity-mild';
    default: return '';
  }
}

/** The total as shown to the reader: final, "at least", or incomplete. */
function scoreText(result) {
  if (result.totalScore !== null) return `${result.totalScore} / 110`;
  return result.provisional ? `At least ${result.partialScore} / 110` : 'Incomplete';
}

/** The band as shown to the reader. A withheld band is never blank. */
function severityText(result) {
  if (result.severityLevel === '') return 'Severity withheld until every item is answered';
  const label = severityLabel(result.severityLevel);
  return result.provisional ? `${label} (provisional: at least this band)` : label;
}

/**
 * Sum the SNOT-22 items and classify the result. While an item is unanswered
 * the total is null, and a band is given only if the answers already reach it.
 * @param {AssessmentData} data
 */
function calculateSnot22(data) {
  /** @type {FiredRule[]} */
  const firedRules = [];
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
      console.warn(`SNOT-22 rule ${rule.id} evaluation failed:`, e);
    }
  }

  // Items only ever add to the total, so the sum so far is the lowest total still
  // possible. It can prove a raised band, but it cannot prove the normal range.
  const complete = answeredCount === snot22Rules.length;
  const lowestLevel = classifySnot22Score(partialScore);
  const totalScore = complete ? partialScore : null;
  const severityLevel = complete || lowestLevel !== 'normal' ? lowestLevel : '';
  const provisional = !complete && severityLevel !== '';
  return { totalScore, partialScore, severityLevel, provisional, answeredCount, firedRules };
}

export { classifySnot22Score, severityLabel, severityClass, scoreText, severityText, calculateSnot22 };
