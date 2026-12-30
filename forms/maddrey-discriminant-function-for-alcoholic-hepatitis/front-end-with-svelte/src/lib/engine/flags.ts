import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    mdf: number | null;
    infectionScreened: string;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'severe-alcoholic-hepatitis') {
    flags.push({
      id: 'F-MDF-SEV-001',
      category: 'corticosteroid-evaluation',
      priority: 'high',
      description: `Maddrey mDF ${ev.mdf} (>= 32) indicates severe alcoholic hepatitis with high 28-day mortality.`,
      suggestedAction:
        'Refer to hepatology, evaluate prednisolone 40 mg/day eligibility (STOPAH/EASL), and plan Day-7 Lille score reassessment.'
    });
  }
  if (ev.mdf !== null && ev.mdf >= 32 && ev.infectionScreened === 'no') {
    flags.push({
      id: 'F-MDF-INF-001',
      category: 'infection-screen-required',
      priority: 'high',
      description:
        'Severe alcoholic hepatitis (mDF >= 32) without completed infection screen (ascitic tap, blood/urine cultures, CXR).',
      suggestedAction:
        'Complete full septic screen and exclude active infection/GI bleed before starting corticosteroids.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing Maddrey mDF input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide PT, control PT, serum bilirubin, and infection-screen status.'
    });
  }
  return flags;
}
