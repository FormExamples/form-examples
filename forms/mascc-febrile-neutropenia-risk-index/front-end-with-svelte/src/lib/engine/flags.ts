import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const mascc = d.mascc || ({} as Partial<AssessmentData['mascc']>);
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore < 21 || mascc.noHypotension === 'no') {
    flags.push({
      id: 'F-MASCC-HIGH-001',
      category: 'inpatient-iv-sepsis-mandatory',
      priority: 'high',
      description:
        'MASCC < 21 or hypotension \u2014 high risk of serious medical complications or mortality.',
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
