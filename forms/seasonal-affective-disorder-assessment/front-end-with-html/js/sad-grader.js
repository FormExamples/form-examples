import { classifyPhq9, classifySpaq, phq9Items, spaqItems } from './sad-rules.js';

// Pure SAD grader. Takes an `AssessmentData` object and returns the SPAQ
// total + band, the PHQ-9 total + band, the combined severity, and the
// audit trail of fired rules.
//
// Combined severity rules (in order — first match wins):
//   1. critical  -> suicidal ideation or intent, self-harm or a previous attempt,
//                   PHQ-9 item 9 >= 1, or PHQ-9 total >= 20.
//   2. severe    -> SPAQ 'sad-likely' AND PHQ-9 'moderately-severe'.
//   3. moderate  -> SPAQ 'sad-likely' OR PHQ-9 'moderate' or 'moderately-severe'.
//   4. mild      -> SPAQ 'subsyndromal' OR PHQ-9 'mild'.
//   5. no-sad    -> otherwise, with every question above answered; else ''.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').FiredRule} FiredRule
 * @typedef {import('./types.js').CombinedSeverity} CombinedSeverity
 * @typedef {import('./types.js').SpaqBand} SpaqBand
 * @typedef {import('./types.js').Phq9Band} Phq9Band
 */

/** The points of an item, or null when it is unanswered (never 0). */
function answered(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function sum(points) {
  return points.reduce((total, score) => total + (score ?? 0), 0);
}

/**
 * Grade a SAD assessment.
 *
 * @param {AssessmentData} data
 * @returns {{
 *   spaqScore: (number|null),
 *   spaqMinimumScore: number,
 *   spaqBand: (SpaqBand|''),
 *   spaqProvisional: boolean,
 *   phq9Score: (number|null),
 *   phq9MinimumScore: number,
 *   phq9SubstitutedItems: number,
 *   phq9Band: (Phq9Band|''),
 *   phq9Provisional: boolean,
 *   combinedSeverity: (CombinedSeverity|''),
 *   combinedSeverityProvisional: boolean,
 *   firedRules: FiredRule[]
 * }}
 */
function gradeSAD(data) {
  /** @type {FiredRule[]} */
  const firedRules = [];

  // ─── SPAQ Global Seasonality Score ───────────────────────
  const spaqPoints = spaqItems.map((item) => answered(data[item.section]?.[item.subsection]?.[item.field]));
  spaqItems.forEach((item, i) => {
    const score = spaqPoints[i];
    if (score !== null) {
      firedRules.push({
        id: item.id,
        category: `SPAQ • ${item.category}`,
        description: item.label,
        score
      });
    }
  });
  const spaqMinimumScore = sum(spaqPoints);
  const spaqComplete = !spaqPoints.includes(null);
  const spaqScore = spaqComplete ? spaqMinimumScore : null;
  const spaqReached = classifySpaq(spaqMinimumScore);
  // The lowest band is withheld ('') until every item is answered.
  const spaqBand = !spaqComplete && spaqReached === 'no-sad' ? '' : spaqReached;
  const spaqProvisional = !spaqComplete && spaqBand === 'subsyndromal';

  // ─── PHQ-9 ───────────────────────────────────────────────
  const phq9Points = phq9Items.map((item) => answered(data.currentMood.phq9[item.field]));
  phq9Items.forEach((item, i) => {
    const score = phq9Points[i];
    if (score !== null) {
      firedRules.push({
        id: item.id,
        category: `PHQ-9 • ${item.category}`,
        description: item.label,
        score
      });
    }
  });
  const phq9MinimumScore = sum(phq9Points);
  const phq9Blank = phq9Points.filter((score) => score === null).length;
  // Published rule: the mean of the answered items stands in for one or two blanks;
  // with more, there is no total.
  const phq9SubstitutedItems = phq9Blank <= 2 ? phq9Blank : 0;
  const phq9Score = phq9Blank <= 2 ? Math.round((phq9MinimumScore * 9) / (9 - phq9Blank)) : null;
  const phq9Reached = classifyPhq9(phq9Score ?? phq9MinimumScore);
  const phq9Band = phq9Score === null && phq9Reached === 'minimal' ? '' : phq9Reached;
  const phq9Provisional = phq9Score === null && phq9Band !== '' && phq9Band !== 'severe';

  // ─── Combined severity ───────────────────────────────────
  const risk = data.riskAssessment;
  const phq9Q9 = answered(data.currentMood.phq9.q9);
  // An answer still missing here could raise the severity as far as critical.
  const missing =
    !spaqComplete ||
    phq9Score === null ||
    phq9Q9 === null ||
    risk.suicidalIdeation === '' ||
    risk.suicidalIntent === '' ||
    risk.selfHarm === '' ||
    risk.previousAttempt === '';

  let combinedSeverity;
  if (
    risk.suicidalIdeation === 'yes' ||
    risk.suicidalIntent === 'yes' ||
    risk.selfHarm === 'yes' ||
    risk.previousAttempt === 'yes' ||
    (phq9Q9 ?? 0) >= 1 ||
    phq9Band === 'severe'
  ) {
    combinedSeverity = 'critical';
  } else if (spaqBand === 'sad-likely' && phq9Band === 'moderately-severe') {
    combinedSeverity = 'severe';
  } else if (
    spaqBand === 'sad-likely' ||
    phq9Band === 'moderate' ||
    phq9Band === 'moderately-severe'
  ) {
    combinedSeverity = 'moderate';
  } else if (spaqBand === 'subsyndromal' || phq9Band === 'mild') {
    combinedSeverity = 'mild';
  } else {
    combinedSeverity = missing ? '' : 'no-sad';
  }
  const combinedSeverityProvisional =
    missing && combinedSeverity !== '' && combinedSeverity !== 'critical';

  return {
    spaqScore,
    spaqMinimumScore,
    spaqBand,
    spaqProvisional,
    phq9Score,
    phq9MinimumScore,
    phq9SubstitutedItems,
    phq9Band,
    phq9Provisional,
    combinedSeverity,
    combinedSeverityProvisional,
    firedRules
  };
}

export { gradeSAD };
