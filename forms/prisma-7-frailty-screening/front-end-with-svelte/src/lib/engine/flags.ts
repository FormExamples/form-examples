import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const p7 = d.p7 || ({} as Partial<AssessmentData['p7']>);
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 3) {
    flags.push({
      id: 'F-P7-CGA-001',
      category: 'cga-referral-indicated',
      priority: 'medium',
      description:
        'PRISMA-7 >= 3 meets NICE NG56 / BGS threshold for frailty requiring Comprehensive Geriatric Assessment.',
      suggestedAction:
        'Refer for multidisciplinary CGA, falls assessment, and structured medication review.'
    });
  }
  if (p7.canCountOnSomeone === 'no' && p7.needRegularHelp === 'yes') {
    flags.push({
      id: 'F-P7-ISO-001',
      category: 'social-isolation-risk',
      priority: 'medium',
      description:
        'Needs regular help without a close support person \u2014 high risk of crisis admission.',
      suggestedAction: 'Trigger urgent social-care / community support referral.'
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
