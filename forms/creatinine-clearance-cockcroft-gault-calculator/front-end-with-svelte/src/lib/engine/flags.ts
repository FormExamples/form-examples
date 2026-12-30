import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: { crcl: number | null; age: number | null; firedRules: FiredRule[]; missingItems: string[] },
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'severe-impairment' || riskBand === 'kidney-failure') {
    flags.push({
      id: 'F-CG-DOSE-001',
      category: 'renal-drug-dosing-alert',
      priority: 'high',
      description: `Cockcroft-Gault CrCl ${ev.crcl} mL/min (< 30 mL/min) — major renal dose reduction or contraindication for DOACs, metformin, LMWH, aminoglycosides, and gabapentinoids.`,
      suggestedAction:
        'Review BNF / Renal Drug Database for every renally cleared medicine before prescribing.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing Cockcroft-Gault input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide age, dosing weight (actual/IBW/AdjBW), serum creatinine, and sex.'
    });
  }
  return flags;
}
