// Composite grader for the Hip Replacement Surgery Evaluation.
//
// Composes the Oxford Hip Score, the Kellgren and Lawrence grade, the
// conservative-treatment audit, and the safety flags into a single pure,
// deterministic grading result. The public entry point is
// `calculateHipEvaluation(data)`. The output shape and the rule / flag IDs
// are identical across every front-end and the back-end.
//
// Algorithm: rule-order evaluation. `continue-conservative` is checked first
// (conservative measures not exhausted overrides everything else), then
// `not-indicated`, then `strong-candidate`, then `candidate`, then
// `mdt-review` as the fallback. See ../../spec/index.md section 3.

import { detectFlags } from './flagged-issues.js';
import { ageInYears, calculateBmi, num, rule, scoreOhs } from './ohs-rules.js';

const CANDIDACY_VALUES = [
  'strong-candidate',
  'candidate',
  'continue-conservative',
  'not-indicated',
  'mdt-review'
];

/**
 * Derive the computed surgical-candidacy recommendation. The total is passed as a
 * range, because unanswered items leave more than one total possible. A recommendation
 * is given only when every total in the range leads to it (or to a stronger one);
 * otherwise it is ''.
 */
function deriveCandidacy(
  lowestTotal,
  kellgrenLawrenceGrade,
  conservativeMeasuresExhausted,
  highestTotal = lowestTotal
) {
  const kl = kellgrenLawrenceGrade;
  const exact = lowestTotal === highestTotal;
  const score = exact ? highestTotal : null;
  const ohsText = exact ? String(highestTotal) : `of at most ${highestTotal}`;
  const result = (ruleId, candidacy, description) => ({
    candidacy,
    firedRules: [rule(ruleId, 'composite', 'candidacy', score, candidacy, 'candidacy', description)]
  });

  if (conservativeMeasuresExhausted === 'no') {
    return {
      candidacy: 'continue-conservative',
      firedRules: [
        rule(
          'R-CANDIDACY-CONSERVATIVE-NOT-EXHAUSTED',
          'conservative',
          'exhausted',
          null,
          'continue-conservative',
          'candidacy',
          'Conservative measures have not been exhausted, so surgery is not yet indicated regardless of the Oxford Hip Score or imaging grade.'
        )
      ]
    };
  }
  if (conservativeMeasuresExhausted !== 'yes') {
    return result(
      'R-CANDIDACY-INCOMPLETE',
      '',
      'No recommendation: it is not recorded whether conservative measures are exhausted.'
    );
  }
  if (lowestTotal >= 40 || (kl !== null && kl <= 1)) {
    return result(
      'R-CANDIDACY-NOT-INDICATED',
      'not-indicated',
      lowestTotal >= 40
        ? 'Oxford Hip Score is 40 or above: surgery is not currently indicated.'
        : `Kellgren and Lawrence grade ${kl} is 1 or below: surgery is not currently indicated.`
    );
  }
  if (highestTotal <= 19 && kl !== null && kl >= 3) {
    return result(
      'R-CANDIDACY-STRONG',
      'strong-candidate',
      `Oxford Hip Score ${ohsText} is 19 or below with Kellgren and Lawrence grade ${kl}: a strong candidate for surgery.`
    );
  }
  if (highestTotal <= 29 && kl !== null && kl >= 2) {
    return result(
      'R-CANDIDACY-CANDIDATE',
      'candidate',
      `Oxford Hip Score ${ohsText} is 29 or below with Kellgren and Lawrence grade ${kl}: a candidate for surgery.`
    );
  }
  if (highestTotal >= 40 || (kl !== null && kl >= 2 && lowestTotal < 30)) {
    return result(
      'R-CANDIDACY-INCOMPLETE',
      '',
      'No recommendation: too many Oxford Hip Score items are unanswered to decide between surgery and no surgery.'
    );
  }
  return result(
    'R-CANDIDACY-MDT-REVIEW',
    'mdt-review',
    `Oxford Hip Score ${ohsText} and Kellgren and Lawrence grade ${kl ?? 'unknown'} form a mixed or borderline picture requiring multidisciplinary-team review.`
  );
}

/**
 * Public entry point. Pure and deterministic: no I/O, no clock. The caller
 * supplies the assessment date via `data.clinician.assessmentDate`, so age is
 * computed from recorded data rather than from `Date.now()`.
 *
 * @param {object} data - the evaluation data model from emptyEvaluation()
 * @returns {{
 *   ohsTotal:number|null, ohsHighestPossible:number, ohsItemsAnswered:number,
 *   ohsCategory:string, provisional:boolean, bmi:number|null,
 *   kellgrenLawrenceGrade:number|null,
 *   computedCandidacy:string, finalCandidacy:string, overrideReason:string,
 *   firedRules:object[], flags:object[]
 * }}
 */
function calculateHipEvaluation(data) {
  const firedRules = [];

  const age = ageInYears(data.patient.birthDate, data.clinician.assessmentDate);
  const bmi = calculateBmi(data.patient.heightAsCm, data.patient.weightAsKg);

  // --- Oxford Hip Score (primary instrument) ------------------------------
  const ohs = scoreOhs(data);
  firedRules.push(...ohs.firedRules);

  const kellgrenLawrenceGrade = num(data.imaging.kellgrenLawrenceGrade);
  if (kellgrenLawrenceGrade !== null) {
    firedRules.push(
      rule(
        'R-IMAGING-KL-GRADE',
        'imaging',
        'kellgren-lawrence',
        kellgrenLawrenceGrade,
        String(kellgrenLawrenceGrade),
        'radiographic-grading',
        `Kellgren and Lawrence grade ${kellgrenLawrenceGrade}.`
      )
    );
  }

  // --- Surgical candidacy ---------------------------------------------------
  const { candidacy: computedCandidacy, firedRules: candidacyRules } = deriveCandidacy(
    ohs.lowestPossible,
    kellgrenLawrenceGrade,
    data.conservative.conservativeMeasuresExhausted,
    ohs.highestPossible
  );
  firedRules.push(...candidacyRules);

  // --- Clinician override -----------------------------------------------------
  // The override changes the candidacy recommendation only. Safety flags are
  // computed independently below and are always reported.
  const override = data.summary.overrideCandidacy;
  const finalCandidacy = override && CANDIDACY_VALUES.includes(override) ? override : computedCandidacy;
  const overrideReason = finalCandidacy !== computedCandidacy ? data.summary.overrideReason : '';

  const flags = detectFlags(data, { bmi, age, unansweredItems: ohs.unansweredItems });

  return {
    ohsTotal: ohs.total,
    ohsHighestPossible: ohs.highestPossible,
    ohsItemsAnswered: ohs.itemsAnswered,
    ohsCategory: ohs.category,
    provisional: ohs.provisional,
    bmi,
    kellgrenLawrenceGrade,
    computedCandidacy,
    finalCandidacy,
    overrideReason,
    firedRules,
    flags
  };
}

/** Display labels for the OHS category bands. */
const OHS_CATEGORY_LABELS = {
  severe: 'Severe (0–19)',
  moderate: 'Moderate (20–29)',
  'mild-to-moderate': 'Mild-to-moderate (30–39)',
  satisfactory: 'Satisfactory (40–48)',
  '': 'Incomplete'
};

/** Display labels for the surgical-candidacy recommendation. */
const CANDIDACY_LABELS = {
  'strong-candidate': 'Strong candidate for surgery',
  candidate: 'Candidate for surgery',
  'continue-conservative': 'Continue conservative management',
  'not-indicated': 'Not currently indicated',
  'mdt-review': 'Multidisciplinary-team review',
  '': 'Incomplete'
};

/** The total as shown to the reader: a partly answered score is only an upper limit. */
function ohsTotalText(result) {
  if (result.ohsTotal !== null) return `${result.ohsTotal} / 48`;
  return result.ohsHighestPossible === 48 ? 'Incomplete' : `At most ${result.ohsHighestPossible} / 48`;
}

/** The band as shown to the reader. A withheld band is never blank. */
function ohsCategoryText(result) {
  const label = OHS_CATEGORY_LABELS[result.ohsCategory];
  return result.provisional ? `At least ${label} (provisional)` : label;
}

export {
  calculateHipEvaluation,
  deriveCandidacy,
  OHS_CATEGORY_LABELS,
  CANDIDACY_LABELS,
  CANDIDACY_VALUES, ohsTotalText, ohsCategoryText };
