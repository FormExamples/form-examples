import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    lossPct: number | null;
    lossGrams: number | null;
    notRegained: boolean;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.lossPct !== null && ev.lossPct >= 10.0) {
    flags.push({
      id: 'F-NEO-HYP-001',
      category: 'hypernatraemic-dehydration-risk',
      priority: 'high',
      description: `Newborn weight loss ${ev.lossPct}% (>= 10% NICE NG75 threshold) — high risk of hypernatraemic dehydration, hypoglycaemia, and severe jaundice.`,
      suggestedAction:
        'Arrange urgent paediatric clinical assessment, observed feeding support, and check serum Na+, glucose, and bilirubin (especially if >= 12% or lethargic).'
    });
  }
  if (ev.notRegained && ev.lossPct !== null && ev.lossPct < 10.0) {
    flags.push({
      id: 'F-NEO-REGAIN-001',
      category: 'other',
      priority: 'medium',
      description: `Weight is still ${ev.lossPct}% below birth weight after 3 weeks of age.`,
      suggestedAction: 'Arrange a feeding assessment and clinical review, and re-weigh.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing neonatal weight input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide birth weight (g), current weight (g), and postnatal age (days).'
    });
  }
  return flags;
}
