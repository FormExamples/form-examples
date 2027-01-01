import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: { bfPct: number | null; sex: string; firedRules: FiredRule[]; missingItems: string[] },
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'below-essential-fat-floor') {
    flags.push({
      id: 'F-BF-LOW-001',
      category: 'low-essential-fat-warning',
      priority: 'high',
      description: `Estimated body fat (${ev.bfPct}%) is near or below essential physiological fat floor (<5% men / <13% women) — risk of RED-S / endocrine dysfunction.`,
      suggestedAction:
        'Screen for Relative Energy Deficiency in Sport (RED-S), amenorrhoea, bone-density risk, and disordered eating.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing circumference input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction:
        'Provide sex, height, neck and waist circumferences (cm), and the hip circumference for women.'
    });
  }
  return flags;
}
