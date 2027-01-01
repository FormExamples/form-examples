import type { AssessmentData, FiredRule } from './types.js';

const TO_PRED: Record<string, { mult: number; label: string }> = {
  hydrocortisone: { mult: 0.25, label: 'Hydrocortisone (20 mg = 5 mg pred)' },
  prednisolone: { mult: 1.0, label: 'Prednisolone / Prednisone (5 mg = 5 mg pred)' },
  methylprednisolone: { mult: 1.25, label: 'Methylprednisolone (4 mg = 5 mg pred)' },
  dexamethasone: { mult: 6.67, label: 'Dexamethasone (0.75 mg = 5 mg pred)' }
};

export function evaluateSteroid(data: Partial<AssessmentData>) {
  const d = data || {};
  const s = d.steroid || ({} as Partial<AssessmentData['steroid']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const agent = s.corticosteroidAgent || '';
  const dose =
    typeof s.dailyDoseMg === 'number' && Number.isFinite(s.dailyDoseMg) && s.dailyDoseMg > 0
      ? s.dailyDoseMg
      : null;
  const weeks =
    typeof s.durationWeeks === 'number' && Number.isFinite(s.durationWeeks) && s.durationWeeks >= 0
      ? s.durationWeeks
      : null;

  if (!agent || !(agent in TO_PRED)) missingItems.push('Systemic corticosteroid agent');
  if (dose === null) missingItems.push('Daily dose (mg/day)');
  if (weeks === null) missingItems.push('Course duration (weeks)');

  let predEquivMg: number | null = null;
  let predEquivExact: number | null = null;
  if (agent && agent in TO_PRED && dose !== null) {
    const meta = TO_PRED[agent];
    predEquivExact = Math.round(dose * meta.mult * 1e9) / 1e9;
    predEquivMg = Math.round(predEquivExact * 10) / 10;
    const hydroEq = Math.round(predEquivMg * 4);
    const dexEq = Math.round((predEquivMg / 6.67) * 100) / 100;
    firedRules.push({
      id: 'R-STR-EQ',
      instrument: 'steroid-equivalence',
      points: Math.round(predEquivMg),
      band: '',
      category: 'glucocorticoid-potency',
      description: `Equivalent to ${predEquivMg} mg/day prednisolone (~${hydroEq} mg hydrocortisone, ~${dexEq} mg dexamethasone; ${meta.label}).`
    });
  }
  return { predEquivMg, predEquivExact, durationWeeks: weeks, firedRules, missingItems };
}
