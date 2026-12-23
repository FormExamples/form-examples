import type { AssessmentData, PSQIComponentDefinition } from './types';

/**
 * The 7 PSQI (Pittsburgh Sleep Quality Index) components.
 * Each component is scored 0-3.
 * Total score range: 0-21
 *
 * Component scoring:
 *   0 = No difficulty
 *   1 = Slight difficulty
 *   2 = Moderate difficulty
 *   3 = Severe difficulty
 */
export const psqiComponents: PSQIComponentDefinition[] = [
  {
    id: 'PSQI-C1',
    componentNumber: 1,
    name: 'Subjective sleep quality',
    description: 'Overall rating of sleep quality during the past month'
  },
  {
    id: 'PSQI-C2',
    componentNumber: 2,
    name: 'Sleep latency',
    description: 'Time taken to fall asleep and frequency of difficulty falling asleep'
  },
  {
    id: 'PSQI-C3',
    componentNumber: 3,
    name: 'Sleep duration',
    description: 'Actual hours of sleep obtained per night'
  },
  {
    id: 'PSQI-C4',
    componentNumber: 4,
    name: 'Sleep efficiency',
    description: 'Percentage of time in bed actually spent sleeping'
  },
  {
    id: 'PSQI-C5',
    componentNumber: 5,
    name: 'Sleep disturbances',
    description: 'Frequency of various sleep-disrupting events'
  },
  {
    id: 'PSQI-C6',
    componentNumber: 6,
    name: 'Sleep medication use',
    description: 'Frequency of using medication to aid sleep'
  },
  {
    id: 'PSQI-C7',
    componentNumber: 7,
    name: 'Daytime dysfunction',
    description: 'Difficulty staying awake and maintaining enthusiasm during the day'
  }
];

/**
 * Frequency response options used throughout the PSQI.
 */
export const frequencyResponseOptions = [
  { value: 'not-during-past-month', label: 'Not during the past month' },
  { value: 'less-than-once-week', label: 'Less than once a week' },
  { value: 'once-or-twice-week', label: 'Once or twice a week' },
  { value: 'three-or-more-week', label: 'Three or more times a week' }
];

/**
 * Convert a frequency option to a numeric score (0-3).
 */
export function frequencyToScore(freq: string): number {
  switch (freq) {
    case 'not-during-past-month':
      return 0;
    case 'less-than-once-week':
      return 1;
    case 'once-or-twice-week':
      return 2;
    case 'three-or-more-week':
      return 3;
    default:
      return 0;
  }
}

/** Self-rated overall sleep quality (PSQI component 1), 0-3. */
export const overallQualityScores: Record<string, number> = {
  'very-good': 0,
  'fairly-good': 1,
  'fairly-bad': 2,
  'very-bad': 3
};

/** How much of a problem keeping up enthusiasm has been, 0-3. */
export const enthusiasmScores: Record<string, number> = {
  'no-problem': 0,
  'slight-problem': 1,
  'somewhat-problem': 2,
  'big-problem': 3
};

/**
 * The scored questions, as [section, field, what the clinician calls it].
 * "Other reasons" is not listed: a blank answer there scores 0 in the
 * published method, because the question is optional.
 */
export const psqiScoredItems: [keyof AssessmentData, string, string][] = [
  ['sleepHabits', 'overallSleepQuality', 'overall sleep quality'],
  ['sleepHabits', 'minutesToFallAsleep', 'minutes to fall asleep'],
  ['sleepLatency', 'timeToFallAsleep', 'trouble falling asleep within 30 minutes'],
  ['sleepDuration', 'actualSleepHours', 'hours of actual sleep'],
  ['sleepEfficiency', 'hoursInBed', 'hours in bed'],
  ['sleepEfficiency', 'hoursAsleep', 'hours asleep'],
  ['sleepDisturbances', 'wakeUpMiddleNight', 'waking in the night'],
  ['sleepDisturbances', 'bathroomTrips', 'using the bathroom'],
  ['sleepDisturbances', 'breathingDifficulty', 'breathing difficulty'],
  ['sleepDisturbances', 'coughingSnoring', 'coughing or snoring'],
  ['sleepDisturbances', 'tooHot', 'feeling too hot'],
  ['sleepDisturbances', 'tooCold', 'feeling too cold'],
  ['sleepDisturbances', 'badDreams', 'bad dreams'],
  ['sleepDisturbances', 'pain', 'pain'],
  ['sleepMedicationUse', 'frequency', 'sleep medicine use'],
  ['daytimeDysfunction', 'troubleStayingAwake', 'trouble staying awake'],
  ['daytimeDysfunction', 'enthusiasmProblem', 'keeping up enthusiasm']
];

/**
 * The scored questions that have no usable answer. Zero hours in bed cannot
 * give a sleep efficiency, so it counts as unanswered.
 */
export function unansweredPsqiItems(data: AssessmentData): string[] {
  return psqiScoredItems
    .filter(([section, field]) => {
      const value = (data[section] as unknown as Record<string, unknown>)[field];
      if (field === 'hoursInBed') return !(Number(value) > 0);
      return value === '' || value === null || value === undefined;
    })
    .map(([, , label]) => label);
}
