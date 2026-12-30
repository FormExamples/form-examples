import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 45) {
    flags.push({
      id: 'F-MFS-HIGH-001',
      category: 'high-fall-bundle-required',
      priority: 'high',
      description: 'Morse Fall Scale >= 45 \u2014 high risk of inpatient fall with injury.',
      suggestedAction:
        'Activate high-risk fall-prevention bundle immediately and review sedatives, antihypertensives, and delirium status.'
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
