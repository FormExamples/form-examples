import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 4) {
    flags.push({
      id: 'F-ASRS-POS-001',
      category: 'specialist-adhd-referral',
      priority: 'medium',
      description: 'Four or more WHO ASRS Part A items fall in the clinically shaded threshold.',
      suggestedAction:
        'Confirm symptom onset before age 12 and cross-setting impairment; arrange specialist adult ADHD diagnostic assessment.'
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
