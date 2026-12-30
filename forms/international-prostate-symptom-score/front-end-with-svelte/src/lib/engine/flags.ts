import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const ipss = d.ipss || ({} as Partial<AssessmentData['ipss']>);
  const flags: FlaggedIssue[] = [];
  if (
    ipss.q8QualityOfLife === '4' ||
    ipss.q8QualityOfLife === '5' ||
    ipss.q8QualityOfLife === '6'
  ) {
    flags.push({
      id: 'F-IPSS-QOL-001',
      category: 'high-symptom-bother',
      priority: 'medium',
      description: 'High urinary symptom bother (IPSS QoL >= 4: mostly dissatisfied to terrible).',
      suggestedAction:
        'Prioritize active medical or surgical symptom-relief discussion regardless of absolute symptom total.'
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
