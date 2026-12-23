// Oxford Knee Score (OKS) and surgical-candidacy rules.
//
// OKS is published by Dawson, Fitzpatrick, Murray & Carr (J Bone Joint Surg
// Br 1998) and is free to use for non-commercial clinical purposes with
// attribution. See ../../doc/oks-scoring.md for the item-by-item table and
// the candidacy precedence order. This module is the plain-JS port of
// ../../front-end-with-svelte/src/lib/engine/oks-rules.ts and utils.ts.
//
// Every function here is pure: same inputs, same outputs, no I/O, no clock.

import { OKS_ITEM_KEYS } from './types.js';

/** Coerce a possibly-empty numeric field to a number or null. */
function num(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/** Round to one decimal place, the precision the SQL schema stores BMI at. */
function round1(n) {
  return Math.round(n * 10) / 10;
}

/** Build a fired-rule record for the audit trail and the report. */
function rule(ruleId, instrument, component, score, band, category, description) {
  return { ruleId, instrument, component, score, band, category, description };
}

/**
 * Age in whole years at the assessment date, or null when either date is
 * unknown. The assessment date is passed in rather than read from the clock
 * so the engine stays pure.
 */
function ageInYears(birthDate, assessmentDate) {
  if (!birthDate) return null;
  const born = new Date(birthDate);
  const at = assessmentDate ? new Date(assessmentDate) : null;
  if (Number.isNaN(born.getTime()) || !at || Number.isNaN(at.getTime())) return null;
  let age = at.getFullYear() - born.getFullYear();
  const m = at.getMonth() - born.getMonth();
  if (m < 0 || (m === 0 && at.getDate() < born.getDate())) age -= 1;
  return age;
}

/** Body mass index from height (cm) and weight (kg), or null if either is missing. */
function computeBmi(heightAsCm, weightAsKg) {
  const height = num(heightAsCm);
  const weight = num(weightAsKg);
  if (height === null || height <= 0 || weight === null) return null;
  const metres = height / 100;
  return round1(weight / (metres * metres));
}

/**
 * Score the 12-item Oxford Knee Score. A low score is a bad one, so an unanswered item
 * must not count as 0: the band comes from the highest total still possible, and is
 * withheld while that is 'satisfactory'.
 */
function scoreOks(oks) {
  const itemScores = {};
  let lowestPossible = 0;
  const unansweredItems = [];

  for (const [index, key] of OKS_ITEM_KEYS.entries()) {
    const value = num(oks[key]);
    itemScores[key] = value;
    if (value === null) unansweredItems.push(index + 1);
    else lowestPossible += value;
  }

  const unanswered = unansweredItems.length;
  const itemsAnswered = OKS_ITEM_KEYS.length - unanswered;
  const highestPossible = lowestPossible + unanswered * 4;
  const total = unanswered === 0 ? lowestPossible : null;
  const leastSevere = oksCategory(highestPossible);
  const category = unanswered > 0 && leastSevere === 'satisfactory' ? '' : leastSevere;
  const provisional = unanswered > 0 && category !== '';

  const firedRules = [];
  if (total !== null) {
    firedRules.push(
      rule(
        'R-OKS-TOTAL',
        'oks',
        'total',
        total,
        category,
        'oxford-knee-score',
        `Oxford Knee Score total ${total} of 48 falls in the ${category.replace(/-/g, ' ')} band.`
      )
    );
  } else {
    firedRules.push(
      rule(
        'R-OKS-INCOMPLETE',
        'oks',
        'total',
        null,
        category,
        'oxford-knee-score',
        `${itemsAnswered} of the 12 Oxford Knee Score items are answered, so the total is at most ${highestPossible} of 48. ${
          category === '' ? 'No band can be given yet.' : `The band is at least ${category.replace(/-/g, ' ')}.`
        }`
      )
    );
  }

  return {
    itemScores,
    total,
    lowestPossible,
    highestPossible,
    itemsAnswered,
    unansweredItems,
    category,
    provisional,
    firedRules
  };
}

/** Map an Oxford Knee Score total to this form's operational category. */
function oksCategory(total) {
  if (total <= 19) return 'severe';
  if (total <= 29) return 'moderate';
  if (total <= 39) return 'mild-to-moderate';
  return 'satisfactory';
}

/** Highest Kellgren-Lawrence radiographic grade across the three compartments. */
function maxKellgrenLawrenceGrade(imaging) {
  const grades = [
    num(imaging.kellgrenLawrenceGradeMedial),
    num(imaging.kellgrenLawrenceGradeLateral),
    num(imaging.kellgrenLawrenceGradePatellofemoral)
  ].filter((g) => g !== null);
  if (grades.length === 0) return null;
  return Math.max(...grades);
}

/**
 * Compute the surgical-candidacy recommendation. The total is passed as a range,
 * because unanswered items leave more than one total possible. A recommendation is
 * given only when every total in the range leads to it (or to a stronger one);
 * otherwise it is ''.
 */
function scoreCandidacy(data, lowestTotal, highestTotal = lowestTotal) {
  const { conservativeMeasuresExhausted } = data.conservative;
  const compartments = [
    num(data.imaging.kellgrenLawrenceGradeMedial),
    num(data.imaging.kellgrenLawrenceGradeLateral),
    num(data.imaging.kellgrenLawrenceGradePatellofemoral)
  ];
  const everyCompartmentGraded = compartments.every((grade) => grade !== null);
  const maxKl = maxKellgrenLawrenceGrade(data.imaging);
  const oksText = lowestTotal === highestTotal ? String(highestTotal) : `of at most ${highestTotal}`;

  let candidacy;
  let description;

  if (conservativeMeasuresExhausted === 'no') {
    candidacy = 'continue-conservative';
    description =
      'Conservative measures are not exhausted, regardless of Oxford Knee Score or Kellgren-Lawrence grade.';
  } else if (conservativeMeasuresExhausted !== 'yes') {
    candidacy = '';
    description =
      'No recommendation: it is not recorded whether conservative measures are exhausted.';
  } else if (highestTotal <= 19 && maxKl !== null && maxKl >= 3) {
    candidacy = 'strong-candidate';
    description = `Oxford Knee Score ${oksText} is 19 or below, Kellgren-Lawrence grade ${maxKl} is 3 or above, and conservative measures are exhausted.`;
  } else if (highestTotal <= 29 && maxKl !== null && maxKl >= 2) {
    candidacy = 'candidate';
    description = `Oxford Knee Score ${oksText} is 29 or below, conservative measures are exhausted, and Kellgren-Lawrence grade ${maxKl} is 2 or above.`;
  } else if (lowestTotal >= 40) {
    candidacy = 'not-indicated';
    description = 'Oxford Knee Score is 40 or above, a satisfactory outcome.';
  } else if (everyCompartmentGraded && maxKl !== null && maxKl <= 1) {
    candidacy = 'not-indicated';
    description = 'Kellgren-Lawrence grade is 1 or below in every compartment.';
  } else if (highestTotal >= 40 || (maxKl !== null && maxKl >= 2 && lowestTotal < 30)) {
    candidacy = '';
    description =
      'No recommendation: too many Oxford Knee Score items are unanswered to decide between surgery and no surgery.';
  } else {
    candidacy = 'mdt-review';
    description =
      maxKl === null || (maxKl <= 1 && !everyCompartmentGraded)
        ? 'A Kellgren-Lawrence grade is missing, so the picture cannot be settled without multidisciplinary-team review.'
        : 'The findings are mixed or borderline and do not clearly satisfy the strong-candidate, candidate, continue-conservative, or not-indicated criteria.';
  }

  const firedRules = [
    rule('R-CANDIDACY', 'candidacy', 'recommendation', null, candidacy, 'surgical-candidacy', description)
  ];

  return { candidacy, maxKellgrenLawrenceGrade: maxKl, firedRules };
}

export {
  num,
  round1,
  rule,
  ageInYears,
  computeBmi,
  scoreOks,
  oksCategory,
  maxKellgrenLawrenceGrade,
  scoreCandidacy
};
