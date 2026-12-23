import { evaluateRules } from './hematology-rules.js';
import { detectAdditionalFlags } from './flagged-issues.js';
import { deviations, missingCoreResults, worstDeviation } from './lab-ranges.js';

/**
 * Pure function: grades the entered laboratory results by the worst one.
 *
 * A result past a critical limit (a high-concern rule) is critical whatever the others are.
 * Otherwise the level follows the largest deviation from the reference range. "Normal" needs
 * hemoglobin, white cells and platelets; without them it is withheld ('draft', shown as
 * "Incomplete"), and a level above normal is provisional because a missing result could be
 * worse. Rules always run, however few results are entered.
 */
function calculateAbnormality(data) {
  const firedRules = evaluateRules(data);
  const missingItems = missingCoreResults(data);
  const answeredCount = deviations(data).length;
  const worst = worstDeviation(data);
  const score = worst?.score ?? 0;

  if (worst === null || (score === 0 && missingItems.length > 0)) {
    return {
      abnormalityLevel: 'draft',
      provisional: false,
      abnormalityScore: null,
      worstResult: '',
      answeredCount,
      missingItems,
      firedRules
    };
  }

  let level;
  if (firedRules.some((rule) => rule.concernLevel === 'high')) level = 'critical';
  else if (score > 50) level = 'severeAbnormality';
  else if (score > 20) level = 'moderateAbnormality';
  else if (score > 0) level = 'mildAbnormality';
  else level = 'normal';

  return {
    abnormalityLevel: level,
    provisional: missingItems.length > 0 && level !== 'critical',
    abnormalityScore: score,
    worstResult: score > 0 ? worst.label : '',
    answeredCount,
    missingItems,
    firedRules
  };
}

/**
 * Full grading entry point: runs the abnormality engine and the additional-flag
 * detector and returns the complete {@link GradingResult} consumed by the wizard,
 * report, and dashboard. Pure function (no side effects).
 */
function gradeAssessment(data) {
  return {
    ...calculateAbnormality(data),
    additionalFlags: detectAdditionalFlags(data),
    timestamp: new Date().toISOString()
  };
}

export { calculateAbnormality, gradeAssessment };
