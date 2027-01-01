import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: { pasi: number | null; firedRules: FiredRule[]; missingItems: string[] },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.pasi !== null && ev.pasi >= 10.0) {
    flags.push({
      id: 'F-PASI-SYS-001',
      category: 'systemic-biologic-threshold',
      priority: 'high',
      description: `PASI ${ev.pasi} (>= 10.0) meets NICE CG153 severe-psoriasis threshold for systemic or biologic therapy evaluation.`,
      suggestedAction:
        'Assess DLQI alongside PASI, screen for psoriatic arthritis (PEST), and evaluate systemic/biologic treatment eligibility.'
    });
  }
  if (ev.missingItems.some((item) => item.endsWith('(they contradict)'))) {
    flags.push({
      id: 'F-PASI-CHECK-001',
      category: 'other',
      priority: 'medium',
      description: 'A region has severity signs but no affected area, so no PASI total is given.',
      suggestedAction: 'Re-examine the region and record both its area and severity.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing PASI input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction:
        'Provide area (0–6) and erythema+induration+desquamation sum (0–12) for all 4 body regions.'
    });
  }
  return flags;
}
