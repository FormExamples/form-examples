import { actRules } from './act-rules.js';

// ACT (Asthma Control Test) grader. Pure functions: take an
// `AssessmentData` object, return the total ACT score (5-25), the
// `ControlLevel`, and the list of fired rules. The total needs all five
// answers. With any missing there is no total; see calculateACT.
//
// Control level cutoffs (ACT total score, 5-25):
//   25         -> Well Controlled
//   20-24      -> Well Controlled, Could Be Better
//   16-19      -> Not Well Controlled
//   <=15       -> Very Poorly Controlled

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').ControlLevel} ControlLevel
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/**
 * Classify a numeric ACT score (5-25) into a control level.
 * @param {number} score
 * @returns {ControlLevel}
 */
function classifyACTScore(score) {
  if (score === 25) return 'well-controlled';
  if (score >= 20) return 'well-controlled-but-could-be-better';
  if (score >= 16) return 'not-well-controlled';
  return 'very-poorly-controlled';
}

/**
 * Friendly label for a ControlLevel.
 * @param {ControlLevel} level
 */
function controlLevelLabel(level, provisional = false) {
  if (provisional) return `At best: ${controlLevelLabel(level)}`;
  switch (level) {
    case 'well-controlled': return 'Well Controlled';
    case 'well-controlled-but-could-be-better': return 'Well Controlled, Could Be Better';
    case 'not-well-controlled': return 'Not Well Controlled';
    case 'very-poorly-controlled': return 'Very Poorly Controlled';
    default: return 'Incomplete';
  }
}

/**
 * CSS class hint for the control level badge.
 * @param {ControlLevel} level
 */
function controlLevelClass(level) {
  switch (level) {
    case 'well-controlled': return 'control-well';
    case 'well-controlled-but-could-be-better': return 'control-well-could-be-better';
    case 'not-well-controlled': return 'control-not-well';
    case 'very-poorly-controlled': return 'control-very-poor';
    default: return '';
  }
}

/** The unanswered ACT questions, in order. */
function unansweredActItems(data) {
  return actRules.filter((rule) => rule.evaluate(data) === 0);
}

/**
 * Score the 5-question Asthma Control Test, with a per-question audit trail.
 *
 * A high score is good, so a blank question counts for nothing in a sum but could
 * still be worth 5. With a question blank there is no total. The control level is
 * shown only when even the best possible total is below 20; it is then marked
 * provisional.
 *
 * @param {AssessmentData} data
 * @returns {{ actScore: number | null, controlLevel: ControlLevel, provisional: boolean, answeredCount: number, firedRules: FiredRule[] }}
 */
function calculateACT(data) {
  /** @type {FiredRule[]} */
  const firedRules = [];
  let total = 0;

  for (const rule of actRules) {
    const score = rule.evaluate(data);
    if (score > 0) {
      total += score;
      firedRules.push({
        id: rule.id,
        category: rule.category,
        description: rule.description,
        score
      });
    }
  }

  const answeredCount = firedRules.length;
  const unanswered = actRules.length - answeredCount;
  if (unanswered === 0) {
    return {
      actScore: total,
      controlLevel: classifyACTScore(total),
      provisional: false,
      answeredCount,
      firedRules
    };
  }

  const bestPossible = total + unanswered * 5;
  const provisional = bestPossible < 20;
  return {
    actScore: null,
    controlLevel: provisional ? classifyACTScore(bestPossible) : '',
    provisional,
    answeredCount,
    firedRules
  };
}

export { classifyACTScore, controlLevelLabel, controlLevelClass, unansweredActItems, calculateACT };
