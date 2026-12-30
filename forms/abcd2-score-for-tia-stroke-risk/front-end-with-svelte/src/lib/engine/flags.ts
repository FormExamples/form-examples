import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const abcd2 = d.abcd2 || ({} as Partial<AssessmentData['abcd2']>);
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 4) {
    flags.push({
      id: 'F-ABCD2-NICE-001',
      category: 'tia-urgent-referral',
      priority: 'high',
      description: 'ABCD2 >= 4 indicates elevated early recurrent stroke risk.',
      suggestedAction:
        'Start aspirin 300 mg daily immediately (unless contraindicated), advise not to drive, and arrange specialist stroke review within 24 hours.'
    });
  }
  if (abcd2.clinicalFeatures === 'unilateral-weakness') {
    flags.push({
      id: 'F-ABCD2-WEAK-001',
      category: 'focal-motor-deficit',
      priority: 'medium',
      description:
        'Unilateral motor weakness recorded \u2014 confirm symptoms have completely resolved (otherwise manage as acute stroke).',
      suggestedAction:
        'If any deficit persists, activate acute stroke / thrombolysis pathway immediately.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing scored item(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction: 'Complete all scored items and re-evaluate.'
    });
  }
  return flags;
}
