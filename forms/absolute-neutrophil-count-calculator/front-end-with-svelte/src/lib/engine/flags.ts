import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: { anc: number | null; febrile: string; firedRules: FiredRule[]; missingItems: string[] },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.anc !== null && ev.anc < 0.5 && ev.febrile === 'yes') {
    flags.push({
      id: 'F-ANC-NEUTSEP-001',
      category: 'neutropenic-sepsis-1hr-emergency',
      priority: 'high',
      description: `NEUTROPENIC SEPSIS EMERGENCY (ANC ${ev.anc} < 0.5 ×10^9/L WITH fever/unwell) — NICE CG151 door-to-needle IV antibiotic target < 1 hour.`,
      suggestedAction:
        'Administer empirical antipseudomonal IV beta-lactam (e.g. piperacillin-tazobactam) IMMEDIATELY, take peripheral + central blood cultures, and score MASCC.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing ANC input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide total WBC, % neutrophils, % bands, and fever/sepsis status.'
    });
  }
  return flags;
}
