import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    doseMg: number | null;
    gfrCapped: boolean;
    rawGfr: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.gfrCapped) {
    flags.push({
      id: 'F-CALV-CAP-001',
      category: 'fda-gfr-125-cap-applied',
      priority: 'high',
      description: `Entered GFR (${ev.rawGfr} mL/min) exceeds 125 mL/min — mandatory FDA/GOG GFR ceiling of 125 mL/min applied to prevent life-threatening myelosuppression.`,
      suggestedAction:
        'Confirm max Calvert dose (e.g. AUC 5 <= 750 mg, AUC 6 <= 900 mg) with oncology pharmacist.'
    });
  }
  if (ev.rawGfr !== null && ev.rawGfr < 30) {
    flags.push({
      id: 'F-CALV-REN-001',
      category: 'severe-renal-sact-hold',
      priority: 'high',
      description: `Severe renal impairment (GFR ${ev.rawGfr} < 30 mL/min): the UK SmPC contraindicates carboplatin unless the possible benefit outweighs the risk.`,
      suggestedAction: 'Hold SACT and escalate immediately to consultant medical oncologist.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing Calvert input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide target AUC and measured/estimated GFR (mL/min).'
    });
  }
  return flags;
}
