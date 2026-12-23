// Oxford Knee Score (OKS) and surgical-candidacy rules.
//
// OKS is published by Dawson, Fitzpatrick, Murray & Carr (J Bone Joint Surg
// Br 1998) and is free to use for non-commercial clinical purposes with
// attribution. See doc/oks-scoring.md for the item-by-item table and the
// candidacy precedence order.
//
// Every function here is pure: same inputs, same outputs, no I/O, no clock.

import { OKS_ITEM_KEYS } from './types';
import type {
  Candidacy,
  FiredRule,
  ImagingSection,
  KneeReplacementSurgeryEvaluation,
  OksCategory,
  OksSection
} from './types';
import { num, rule } from './utils';

export interface OksResult {
  itemScores: Record<string, number | null>;
  /** The 0 to 48 total, or null until all 12 items are answered. */
  total: number | null;
  /** The total if every unanswered item scored 0. */
  lowestPossible: number;
  /** The total if every unanswered item scored 4, the best answer. */
  highestPossible: number;
  itemsAnswered: number;
  /** Published item numbers with no answer. */
  unansweredItems: number[];
  /** The band of the highest possible total; '' while that is still 'satisfactory'. */
  category: OksCategory;
  /** True when the category is a minimum because items are unanswered. */
  provisional: boolean;
  firedRules: FiredRule[];
}

/**
 * Score the 12-item Oxford Knee Score. A low score is a bad one, so an unanswered item
 * must not count as 0: the band comes from the highest total still possible, and is
 * withheld while that is 'satisfactory'.
 */
export function scoreOks(oks: OksSection): OksResult {
  const itemScores: Record<string, number | null> = {};
  let lowestPossible = 0;
  const unansweredItems: number[] = [];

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

  const firedRules: FiredRule[] = [];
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
          category === ''
            ? 'No band can be given yet.'
            : `The band is at least ${category.replace(/-/g, ' ')}.`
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
export function oksCategory(total: number): OksCategory {
  if (total <= 19) return 'severe';
  if (total <= 29) return 'moderate';
  if (total <= 39) return 'mild-to-moderate';
  return 'satisfactory';
}

/** Highest Kellgren-Lawrence radiographic grade across the three compartments. */
export function maxKellgrenLawrenceGrade(imaging: ImagingSection): number | null {
  const grades = [
    num(imaging.kellgrenLawrenceGradeMedial),
    num(imaging.kellgrenLawrenceGradeLateral),
    num(imaging.kellgrenLawrenceGradePatellofemoral)
  ].filter((g): g is number => g !== null);
  if (grades.length === 0) return null;
  return Math.max(...grades);
}

export interface CandidacyResult {
  candidacy: Candidacy;
  maxKellgrenLawrenceGrade: number | null;
  firedRules: FiredRule[];
}

/**
 * Compute the surgical-candidacy recommendation. The total is passed as a range,
 * because unanswered items leave more than one total possible. A recommendation is
 * given only when every total in the range leads to it (or to a stronger one);
 * otherwise it is ''.
 */
export function scoreCandidacy(
  data: KneeReplacementSurgeryEvaluation,
  lowestTotal: number,
  highestTotal: number = lowestTotal
): CandidacyResult {
  const { conservativeMeasuresExhausted } = data.conservative;
  const compartments = [
    num(data.imaging.kellgrenLawrenceGradeMedial),
    num(data.imaging.kellgrenLawrenceGradeLateral),
    num(data.imaging.kellgrenLawrenceGradePatellofemoral)
  ];
  const everyCompartmentGraded = compartments.every((grade) => grade !== null);
  const maxKl = maxKellgrenLawrenceGrade(data.imaging);
  const oksText =
    lowestTotal === highestTotal ? String(highestTotal) : `of at most ${highestTotal}`;

  let candidacy: Candidacy;
  let description: string;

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

  const firedRules: FiredRule[] = [
    rule(
      'R-CANDIDACY',
      'candidacy',
      'recommendation',
      null,
      candidacy,
      'surgical-candidacy',
      description
    )
  ];

  return { candidacy, maxKellgrenLawrenceGrade: maxKl, firedRules };
}
