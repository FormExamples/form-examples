import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const aud = d.aud || ({} as Partial<AssessmentData['aud']>);
  const flags: FlaggedIssue[] = [];
  if (
    ev.totalScore >= 20 ||
    Number(aud.q4ImpairedControl || 0) +
      Number(aud.q5FailedExpectations || 0) +
      Number(aud.q6MorningDrink || 0) >=
      4
  ) {
    flags.push({
      id: 'F-AUD-DEP-001',
      category: 'withdrawal-safety-warning',
      priority: 'high',
      description:
        'Dependence indicators present (AUDIT >= 20 or Items 4\u20136 sum >= 4) \u2014 high risk of alcohol withdrawal syndrome.',
      suggestedAction:
        'Advise against abrupt unsupervised alcohol cessation; arrange medically assisted detoxification and thiamine supplementation.'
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
