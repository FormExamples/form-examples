import { devScreenRules, unansweredScreenItems } from './dev-rules.js';

// Developmental screen grader. Pure functions: take an `AssessmentData`
// object, evaluate every rule from `dev-rules.js`, and return:
//
//   - overallResult     — 'normal' | 'developmental-concern' | 'developmental-delay'
//   - domainResults     — Pass / Concern / Fail per core developmental domain
//   - firedRules        — list of rules that triggered against the data
//
// Mirrors `src/lib/engine/dev-grader.ts` from the SvelteKit reference.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').DomainResult} DomainResult
 * @typedef {import('./types.js').OverallResult} OverallResult
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/**
 * Evaluate developmental screening rules and produce a domain-by-domain and
 * overall summary.
 *
 * @param {AssessmentData} data
 * @returns {{ overallResult: OverallResult,
 *            domainResults: Record<string, DomainResult>,
 *            firedRules: FiredRule[] }}
 */
function calculateDevelopmentalScreen(data) {
  /** @type {FiredRule[]} */
  const firedRules = [];

  for (const rule of devScreenRules) {
    try {
      if (rule.evaluate(data)) {
        firedRules.push({
          id: rule.id,
          domain: rule.domain,
          description: rule.description,
          result: rule.result
        });
      }
    } catch (e) {
      // Rule evaluation failed - log for debugging but continue screening
      console.warn(`Dev screen rule ${rule.id} evaluation failed:`, e);
    }
  }

  // Build domain results from the five core developmental domains.
  // A domain that was not assessed stays '', never 'pass'.
  /** @type {Record<string, DomainResult>} */
  const coreDomainsMap = {
    'Gross Motor': data.developmentalMilestones.grossMotor,
    'Fine Motor': data.developmentalMilestones.fineMotor,
    'Language': data.developmentalMilestones.language,
    'Social-Emotional': data.developmentalMilestones.socialEmotional,
    'Cognitive': data.developmentalMilestones.cognitive
  };

  // Determine overall result based on worst outcome
  const hasFail = firedRules.some((r) => r.result === 'fail');
  const hasConcern = firedRules.some((r) => r.result === 'concern');

  /** @type {OverallResult} */
  let overallResult;
  if (hasFail) {
    overallResult = 'developmental-delay';
  } else if (hasConcern) {
    overallResult = 'developmental-concern';
  } else {
    overallResult = 'normal';
  }

  const incomplete = unansweredScreenItems(data).length > 0;
  if (incomplete && overallResult === 'normal') overallResult = '';
  const provisional = incomplete && overallResult === 'developmental-concern';

  return { overallResult, provisional, domainResults: coreDomainsMap, firedRules };
}

export { calculateDevelopmentalScreen };
