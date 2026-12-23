// The Oxford Hip Score (OHS) — the 12 items presented to the clinician on
// step 4, each a 0 (worst) to 4 (best) Likert scale summing to the OHS total
// (0-48). See doc/ohs-scoring.md for the item concepts and the licensing
// note (Dawson et al. 1996, owned by Oxford University Innovation); the
// question text below is an original paraphrase of each item's clinical
// concept rather than a reproduction of the copyrighted instrument wording.
//
// Field keys match OhsSection in src/lib/engine/types.ts.

import type { OhsSection } from '#lib/engine/types.js';

export interface OhsResponseOption {
  value: number;
  label: string;
}

export interface OhsItemConfig {
  key: keyof OhsSection;
  number: number;
  question: string;
  options: OhsResponseOption[];
}

/** Response labels ordered 4 (best) down to 0 (worst), for a pain/difficulty item. */
function difficultyScale(
  best: string,
  good: string,
  moderate: string,
  poor: string,
  worst: string
): OhsResponseOption[] {
  return [
    { value: 4, label: best },
    { value: 3, label: good },
    { value: 2, label: moderate },
    { value: 1, label: poor },
    { value: 0, label: worst }
  ];
}

export const OHS_ITEMS: OhsItemConfig[] = [
  {
    key: 'painSeverity',
    number: 1,
    question: 'How would you describe the pain you usually have from your hip?',
    options: difficultyScale('None', 'Very mild', 'Mild', 'Moderate', 'Severe')
  },
  {
    key: 'nightPain',
    number: 2,
    question: 'How often has your hip pain troubled you in bed at night?',
    options: difficultyScale(
      'No nights',
      'Only 1 or 2 nights',
      'Some nights',
      'Most nights',
      'Every night'
    )
  },
  {
    key: 'suddenPain',
    number: 3,
    question:
      'How often have you had sudden, severe pain (shooting, stabbing, or spasms) from your hip?',
    options: difficultyScale('No days', 'Only 1 or 2 days', 'Some days', 'Most days', 'Every day')
  },
  {
    key: 'limping',
    number: 4,
    question: 'Have you been limping when walking, because of your hip?',
    options: difficultyScale(
      'Rarely or never',
      'Sometimes, or just at first',
      'Often, not just at first',
      'Most of the time',
      'All of the time'
    )
  },
  {
    key: 'walkingPain',
    number: 5,
    question: 'How long have you been able to walk before the pain from your hip becomes severe?',
    options: difficultyScale(
      'No pain, or more than 30 minutes',
      '16 to 30 minutes',
      '5 to 15 minutes',
      'Around the house only',
      'Not at all'
    )
  },
  {
    key: 'stairs',
    number: 6,
    question: 'Have you been able to climb a flight of stairs?',
    options: difficultyScale(
      'Yes, easily',
      'With little difficulty',
      'With moderate difficulty',
      'With extreme difficulty',
      'No, impossible'
    )
  },
  {
    key: 'dressingSocks',
    number: 7,
    question: 'Have you been able to put on a pair of socks, stockings, or tights?',
    options: difficultyScale(
      'Yes, easily',
      'With little difficulty',
      'With moderate difficulty',
      'With extreme difficulty',
      'No, impossible'
    )
  },
  {
    key: 'standingFromChair',
    number: 8,
    question: 'How painful has it been to stand up from a chair after a meal, because of your hip?',
    options: difficultyScale(
      'Not at all painful',
      'Slightly painful',
      'Moderately painful',
      'Very painful',
      'Unbearable'
    )
  },
  {
    key: 'transport',
    number: 9,
    question:
      'How much trouble have you had getting in or out of a car, or using public transport, because of your hip?',
    options: difficultyScale(
      'No trouble at all',
      'Very little trouble',
      'Moderate trouble',
      'Extreme difficulty',
      'Impossible to do'
    )
  },
  {
    key: 'washingAndDrying',
    number: 10,
    question: 'How much trouble have you had washing and drying yourself because of your hip?',
    options: difficultyScale(
      'No trouble at all',
      'Very little trouble',
      'Moderate trouble',
      'Extreme difficulty',
      'Impossible to do'
    )
  },
  {
    key: 'shopping',
    number: 11,
    question: 'Could you do the household shopping on your own?',
    options: difficultyScale(
      'Yes, easily',
      'With little difficulty',
      'With moderate difficulty',
      'With extreme difficulty',
      'No, impossible'
    )
  },
  {
    key: 'workInterference',
    number: 12,
    question: 'How much has your hip pain interfered with your usual work, including housework?',
    options: difficultyScale('Not at all', 'A little bit', 'Moderately', 'Greatly', 'Totally')
  }
];
