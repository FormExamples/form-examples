import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    deficitL: number | null;
    currentNa: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.currentNa !== null && ev.currentNa < 135) {
    const profound = ev.currentNa < 125;
    flags.push({
      id: 'F-FWD-HYPONA-001',
      category: 'other',
      priority: profound ? 'high' : 'medium',
      description: `${profound ? 'Profound hyponatraemia' : 'Hyponatraemia'} (Na+ ${ev.currentNa} mmol/L) — outside the scope of a free-water deficit calculation.`,
      suggestedAction:
        'Do not give free water or hypotonic fluid; check symptoms, volume status, osmolality and urine sodium, and seek urgent senior review if symptomatic or below 125 mmol/L.'
    });
  }
  if (ev.currentNa !== null && ev.currentNa >= 155) {
    flags.push({
      id: 'F-FWD-RATE-001',
      category: 'cerebral-oedema-rate-guard',
      priority: 'high',
      description: `Severe hypernatraemia (Na+ ${ev.currentNa} mmol/L${ev.deficitL === null ? '' : `, deficit ${ev.deficitL} L`}) — rapid correction risks fatal cerebral oedema.`,
      suggestedAction:
        'Limit serum Na+ reduction to <= 8–10 mmol/L per 24 hours in chronic hypernatraemia; replace deficit over 48–72 hours plus ongoing insensible losses and recheck Na+ every 4–6 hours.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing free-water deficit input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide weight, serum sodium, and TBW demographic group.'
    });
  }
  return flags;
}
