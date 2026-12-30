import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    mlPerHr: number | null;
    mlPerDay: number | null;
    weightKg: number | null;
    restriction: string;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.restriction === 'two-thirds') {
    flags.push({
      id: 'F-HS-SIADH-001',
      category: 'fluid-restriction-applied',
      priority: 'medium',
      description:
        'Two-thirds maintenance restriction applied (e.g. meningitis, pneumonia, bronchiolitis, post-op SIADH risk).',
      suggestedAction:
        'Use isotonic crystalloid (e.g. 0.9% NaCl with 5% glucose + KCl) and monitor plasma Na+ and fluid balance every 12–24 hours.'
    });
  }
  if (ev.weightKg !== null && ev.weightKg > 60) {
    flags.push({
      id: 'F-HS-CAP-001',
      category: 'adult-ceiling-cap',
      priority: 'low',
      description:
        'Weight > 60 kg — routine Holliday-Segar maintenance rate capped at 100 mL/hr (2,400 mL/24h per NICE NG29 / CG174).',
      suggestedAction:
        'Confirm total daily fluid does not exceed 2,000–2,500 mL/day in routine adult maintenance.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing Holliday-Segar input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide patient weight (kg) and fluid-restriction status.'
    });
  }
  return flags;
}
