import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const phq = d.phq || ({} as Partial<AssessmentData['phq']>);
  const flags: FlaggedIssue[] = [];
  if (phq.q9SelfHarm === '1' || phq.q9SelfHarm === '2' || phq.q9SelfHarm === '3') {
    flags.push({
      id: 'F-PHQ9-Q9-001',
      category: 'self-harm-safety-alert',
      priority: 'high',
      description:
        'Positive PHQ-9 Item 9 response (thoughts of death or self-harm) \u2014 IMMEDIATE suicide-risk safety assessment required.',
      suggestedAction:
        'Perform structured suicide-risk assessment (e.g. C-SSRS) and establish safety plan before patient leaves.'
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
