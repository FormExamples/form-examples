import { errorRules, unansweredRiskItems } from './error-rules.js';
import { detectAdditionalFlags } from './flagged-issues.js';

// Medical-error grader. Pure functions: take an `AssessmentData` object,
// evaluate every rule, derive WHO severity, NCC MERP category, and overall
// risk level. Mirrors the SvelteKit `error-grader.ts`.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').FiredRule} FiredRule
 * @typedef {import('./types.js').GradingResult} GradingResult
 * @typedef {import('./types.js').WHOSeverity} WHOSeverity
 * @typedef {import('./types.js').NCCMERPCategory} NCCMERPCategory
 * @typedef {import('./types.js').RiskLevel} RiskLevel
 */

/**
 * Evaluate every error rule, then derive WHO severity, NCC MERP category,
 * and overall risk level.
 *
 * @param {AssessmentData} data
 * @returns {GradingResult}
 */
function calculateErrorGrade(data) {
  /** @type {FiredRule[]} */
  const firedRules = [];

  for (const rule of errorRules) {
    try {
      if (rule.evaluate(data)) {
        firedRules.push({
          id: rule.id,
          category: rule.category,
          description: rule.description,
          grade: rule.grade
        });
      }
    } catch (e) {
      console.warn(`Error rule ${rule.id} evaluation failed:`, e);
    }
  }

  const whoSeverity = data.errorClassification.whoSeverity || '';
  const nccMerpCategory = data.errorClassification.nccMerpCategory || '';
  const incomplete = unansweredRiskItems(data).length > 0;
  const derivedRisk = deriveOverallRisk(firedRules, whoSeverity, nccMerpCategory);
  // "Low" is a conclusion about the whole incident, so it waits for every answer.
  const overallRisk = incomplete && derivedRisk === 'low' ? '' : derivedRisk;
  // The answers so far may already justify a raised risk that could still rise.
  const provisional = incomplete && overallRisk !== '' && overallRisk !== 'critical';
  const additionalFlags = detectAdditionalFlags(data);

  return {
    whoSeverity,
    nccMerpCategory,
    overallRisk,
    provisional,
    firedRules,
    additionalFlags,
    timestamp: new Date().toISOString()
  };
}

/**
 * Derive overall risk from worst fired-rule grade and reporter classifications.
 *
 * @param {FiredRule[]} firedRules
 * @param {WHOSeverity} whoSeverity
 * @param {NCCMERPCategory} nccMerpCategory
 * @returns {RiskLevel}
 */
function deriveOverallRisk(firedRules, whoSeverity, nccMerpCategory) {
  const maxGrade =
    firedRules.length > 0 ? Math.max.apply(null, firedRules.map((r) => r.grade)) : 0;

  const whoRisk = {
    'near-miss': 1,
    'mild': 2,
    'moderate': 3,
    'severe': 4,
    'critical': 5
  };
  const merpRisk = {
    A: 1, B: 1, C: 1,
    D: 2,
    E: 3, F: 3,
    G: 4,
    H: 5, I: 5
  };

  const whoLevel = whoSeverity ? (whoRisk[whoSeverity] || 0) : 0;
  const merpLevel = nccMerpCategory ? (merpRisk[nccMerpCategory] || 0) : 0;
  const effectiveMax = Math.max(maxGrade, whoLevel, merpLevel);

  if (effectiveMax >= 5) return 'critical';
  if (effectiveMax >= 4) return 'high';
  if (effectiveMax >= 3) return 'moderate';
  return 'low';
}

export { calculateErrorGrade };
