import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: { ukeld: number | null; firedRules: FiredRule[]; missingItems: string[] },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.ukeld !== null && ev.ukeld >= 49) {
    flags.push({
      id: 'F-UKELD-LIST-001',
      category: 'transplant-listing-threshold',
      priority: 'high',
      description: `UKELD ${ev.ukeld} (>= 49) predicts > 9% 1-year mortality without liver transplantation — meets NHSBT minimal listing threshold.`,
      suggestedAction:
        'Refer to regional UK Liver Transplant Centre for multidisciplinary transplant assessment.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing UKELD input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction:
        'Provide INR, serum creatinine (µmol/L), bilirubin (µmol/L), and sodium (mmol/L).'
    });
  }
  return flags;
}
