import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 8) {
    flags.push({
      id: 'F-MCHAT-HIGH-001',
      category: 'immediate-diagnostic-referral',
      priority: 'high',
      description:
        'M-CHAT-R score >= 8 indicates high risk of autism spectrum disorder or developmental delay.',
      suggestedAction:
        'Refer directly for specialist multidisciplinary autism assessment and early intervention without waiting for Follow-Up.'
    });
  }
  if (ev.totalScore >= 3 && ev.totalScore < 8) {
    flags.push({
      id: 'F-MCHAT-MED-001',
      category: 'follow-up-interview-needed',
      priority: 'medium',
      description:
        'M-CHAT-R score 3\u20137 \u2014 structured M-CHAT-R/F Follow-Up interview is required.',
      suggestedAction:
        'Complete the M-CHAT-R/F Follow-Up probes for each failed item to confirm referral threshold (>=2).'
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
