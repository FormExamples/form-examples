import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: { egfr: number | null; firedRules: FiredRule[]; missingItems: string[] },
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'kdigo-g4-g5-severe-ckd') {
    flags.push({
      id: 'F-SCHW-NEPH-001',
      category: 'paediatric-nephrology-urgent',
      priority: 'high',
      description: `Severe paediatric renal impairment (Schwartz eGFR ${ev.egfr} < 30 mL/min/1.73m²) — urgent paediatric nephrology review and strict renal drug dosing required.`,
      suggestedAction:
        'Avoid NSAIDs/aminoglycosides/contrast where possible, review BNFc renal adjustments, check electrolytes/bicarbonate/BP/growth, and refer urgently to Paediatric Nephrology.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing Schwartz eGFR input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide child height (cm) and IDMS-traceable serum creatinine (µmol/L).'
    });
  }
  return flags;
}
