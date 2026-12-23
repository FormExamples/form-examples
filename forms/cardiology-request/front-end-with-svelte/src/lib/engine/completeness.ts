import type { CardiologyRequest } from './types.js';

interface ScreenItem {
  label: string;
  unanswered: (d: CardiologyRequest) => boolean;
}

/**
 * Questions that can raise the safety band or the triage tier. A tick box has no
 * "unanswered" state, so an unticked symptom or red flag counts as absent.
 */
const SCREEN_ITEMS: ScreenItem[] = [
  { label: 'troponin status', unanswered: (d) => d.redFlags.troponinStatus === '' },
  { label: 'BNP / NT-proBNP status', unanswered: (d) => d.redFlags.bnpStatus === '' },
  {
    label: 'chest pain character',
    unanswered: (d) => d.symptoms.symptomChestPain && d.symptoms.chestPainCharacter === ''
  },
  {
    label: 'NYHA class',
    unanswered: (d) => d.symptoms.symptomBreathlessness && d.symptoms.nyhaClass === ''
  }
];

/** Unanswered questions that could still raise the safety band. */
export function missingSafetyItems(d: CardiologyRequest): string[] {
  return SCREEN_ITEMS.filter((item) => item.unanswered(d)).map((item) => item.label);
}

/** Unanswered questions that could still raise the triage tier. */
export function missingTriageItems(d: CardiologyRequest): string[] {
  const items = missingSafetyItems(d);
  if (d.triage.urgency === '') items.push('requested urgency');
  return items;
}
