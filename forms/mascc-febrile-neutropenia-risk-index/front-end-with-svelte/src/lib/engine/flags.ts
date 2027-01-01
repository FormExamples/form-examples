import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  // Only once a low score is certain: a blank form says nothing about risk.
  if (ev.maxScore < 21 || ev.hypotension || ev.severe) {
    flags.push({
      id: 'F-MASCC-HIGH-001',
      category: 'inpatient-iv-sepsis-mandatory',
      priority: 'high',
      description:
        'MASCC below 21, hypotension, or severe or moribund illness — high risk of serious medical complications or death.',
      suggestedAction:
        'Admit immediately for empirical IV antipseudomonal therapy; do NOT discharge on oral antibiotics.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing scored item(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Complete all scored items and re-evaluate.'
    });
  }
  return flags;
}
