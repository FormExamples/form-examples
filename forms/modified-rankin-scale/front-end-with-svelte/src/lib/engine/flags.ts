import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const mrs = d.mrs || ({} as Partial<AssessmentData['mrs']>);
  const flags: FlaggedIssue[] = [];
  if (mrs.mrsGrade === '4' || mrs.mrsGrade === '5') {
    flags.push({
      id: 'F-MRS-DEP-001',
      category: 'functional-dependency',
      priority: 'high',
      description:
        'mRS 4\u20135 indicates functional dependency requiring physical assistance for mobility and personal care.',
      suggestedAction:
        'Initiate multidisciplinary neuro-rehabilitation and social-care discharge planning early.'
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
