import { symptomDefinitions } from './symptom-rules.js';
import { severityCategory } from './types.js';

// Symptom Severity Score grader: the sum of six patient ratings, 0-18, and its band.
// The score and its bands are this form's own, not a published instrument.
//   0-2 Minimal, 3-6 Mild, 7-12 Moderate, 13-18 Severe

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/** Convert flow heaviness to numeric score (0-3) or null if unanswered. */
function flowHeavinessScore(flow) {
  switch (flow) {
    case 'light': return 0;
    case 'moderate': return 1;
    case 'heavy': return 2;
    case 'very-heavy': return 3;
    default: return null;
  }
}

/**
 * Calculate the Symptom Severity Score. `symptomScore` is null until every rating that
 * applies is recorded.
 * @param {AssessmentData} data
 * @returns {{ symptomScore: number | null, partialScore: number, symptomCategoryLabel: string, provisional: boolean, missing: string[], firedRules: FiredRule[] }}
 */
function calculateSymptomScore(data) {
  const gs = data.gynecologicalSymptoms;
  const mh = data.menstrualHistory;
  const scores = [
    mh.painSeverity ?? null,
    flowHeavinessScore(mh.flowHeaviness),
    gs.pelvicPain ?? null,
    gs.abnormalBleeding ?? null,
    gs.discharge ?? null,
    gs.urinarySymptoms ?? null
  ];
  // Period pain and flow do not apply after the menopause.
  const needed = data.demographics.menopausalStatus === 'post-menopausal' ? [2, 3, 4, 5] : [0, 1, 2, 3, 4, 5];
  const missing = needed.filter((i) => scores[i] === null).map((i) => symptomDefinitions[i].domain);

  const firedRules = [];
  let partialScore = 0;
  symptomDefinitions.forEach((definition, i) => {
    const score = scores[i] ?? 0;
    if (score > 0) {
      partialScore += score;
      firedRules.push({
        id: definition.id,
        domain: definition.domain,
        description: definition.text,
        score
      });
    }
  });

  // A missing rating can only add points: Severe is final, Mild and Moderate are minimums,
  // and Minimal is withheld.
  const complete = missing.length === 0;
  const category = severityCategory(partialScore);
  return {
    symptomScore: complete ? partialScore : null,
    partialScore,
    symptomCategoryLabel: complete || category !== 'Minimal' ? category : '',
    provisional: !complete && (category === 'Mild' || category === 'Moderate'),
    missing,
    firedRules
  };
}

export { flowHeavinessScore, calculateSymptomScore };
