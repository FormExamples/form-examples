import type { AssessmentData, FiredRule } from './types.js';

const RASS_LABELS: Record<string, string> = {
  '4': '+4 Combative — overtly combative, violent, immediate danger to staff',
  '3': '+3 Very agitated — pulls or removes tube(s)/catheter(s); aggressive',
  '2': '+2 Agitated — frequent non-purposeful movement, fights ventilator',
  '1': '+1 Restless — anxious but movements not aggressive or vigorous',
  '0': '0 Alert and calm',
  '-1': '-1 Drowsy — not fully alert, sustained awakening to voice (>=10 s)',
  '-2': '-2 Light sedation — briefly awakens with eye contact to voice (<10 s)',
  '-3': '-3 Moderate sedation — movement or eye opening to voice (no eye contact)',
  '-4': '-4 Deep sedation — no response to voice, movement/eye opening to physical stimulation',
  '-5': '-5 Unarousable — no response to voice or physical stimulation'
};

export function evaluateRass(data: Partial<AssessmentData>) {
  const d = data || {};
  const r = d.sedation || ({} as Partial<AssessmentData['sedation']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rassScore: number | null = null;

  if (!r.rassLevel || !(r.rassLevel in RASS_LABELS)) {
    missingItems.push('RASS sedation/agitation level');
  } else {
    rassScore = Number(r.rassLevel);
    firedRules.push({
      id: 'R-RASS-LEVEL',
      instrument: 'rass',
      points: rassScore,
      band: '',
      category: 'sedation-level',
      description: RASS_LABELS[r.rassLevel]
    });
  }
  if (!r.targetStatus) {
    missingItems.push('Comparison with ordered RASS target');
  }
  return { rassScore, targetStatus: r.targetStatus || '', firedRules, missingItems };
}
