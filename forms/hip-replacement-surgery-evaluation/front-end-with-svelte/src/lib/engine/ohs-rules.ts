// Oxford Hip Score (OHS) rules.
//
// The OHS is the validated 12-item patient-reported outcome measure for hip
// osteoarthritis (Dawson et al., J Bone Joint Surg Br 1996). Each item is
// scored 0 (worst) to 4 (best); the total is 0-48. The four-band split below
// is this form's operational convention -- see spec/index.md section 3.

import type { FiredRule, HipReplacementSurgeryEvaluation, OhsCategory } from './types';
import { num, rule } from './utils';

export interface OhsResult {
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
  category: OhsCategory;
  /** True when the category is a minimum because items are unanswered. */
  provisional: boolean;
  firedRules: FiredRule[];
}

/** The 12 published items, in published order. */
export const OHS_ITEM_KEYS = [
  'painSeverity',
  'nightPain',
  'suddenPain',
  'limping',
  'walkingPain',
  'stairs',
  'dressingSocks',
  'standingFromChair',
  'transport',
  'washingAndDrying',
  'shopping',
  'workInterference'
] as const;

/** Derive the OHS category from the total, per this form's four-band convention. */
export function ohsCategoryFromTotal(total: number): OhsCategory {
  if (total <= 19) return 'severe';
  if (total <= 29) return 'moderate';
  if (total <= 39) return 'mild-to-moderate';
  return 'satisfactory';
}

/**
 * Score the 12-item Oxford Hip Score. A low score is a bad one, so an unanswered item
 * must not count as 0: the band comes from the highest total still possible, and is
 * withheld while that is 'satisfactory'.
 */
export function scoreOhs(data: HipReplacementSurgeryEvaluation): OhsResult {
  let lowestPossible = 0;
  const unansweredItems: number[] = [];

  for (const [index, key] of OHS_ITEM_KEYS.entries()) {
    const value = num(data.ohs[key]);
    if (value === null) unansweredItems.push(index + 1);
    else lowestPossible += value;
  }

  const unanswered = unansweredItems.length;
  const itemsAnswered = OHS_ITEM_KEYS.length - unanswered;
  const highestPossible = lowestPossible + unanswered * 4;
  const total = unanswered === 0 ? lowestPossible : null;
  const leastSevere = ohsCategoryFromTotal(highestPossible);
  const category = unanswered > 0 && leastSevere === 'satisfactory' ? '' : leastSevere;
  const provisional = unanswered > 0 && category !== '';

  const firedRules: FiredRule[] = [];
  if (total !== null) {
    firedRules.push(
      rule(
        'R-OHS-TOTAL',
        'ohs',
        'total',
        total,
        category,
        'oxford-hip-score',
        `Oxford Hip Score total ${total} of 48 falls in the ${category} band.`
      )
    );
  } else {
    firedRules.push(
      rule(
        'R-OHS-INCOMPLETE',
        'ohs',
        'total',
        null,
        category,
        'oxford-hip-score',
        `${itemsAnswered} of the 12 Oxford Hip Score items are answered, so the total is at most ${highestPossible} of 48. ${
          category === ''
            ? 'No band can be given yet.'
            : `The band is at least ${category.replace(/-/g, ' ')}.`
        }`
      )
    );
  }

  return {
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
