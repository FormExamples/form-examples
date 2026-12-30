import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: { basdai: number | null; firedRules: FiredRule[]; missingItems: string[] },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.basdai !== null && ev.basdai >= 4.0) {
    flags.push({
      id: 'F-BASDAI-BIO-001',
      category: 'biologic-eligibility-threshold',
      priority: 'high',
      description: `BASDAI ${ev.basdai} (>= 4.0) meets active axial spondyloarthritis threshold (NICE TA383 / ASAS-EULAR biologic review).`,
      suggestedAction:
        'Confirm sustained BASDAI >= 4.0 on two occasions 12 weeks apart alongside spinal pain VAS >= 4 cm for TNF/IL-17/JAK inhibitor evaluation.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing BASDAI item(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Complete all six 0–10 numerical rating scale items.'
    });
  }
  return flags;
}
