import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 3) {
    flags.push({
      id: 'F-CCHR-NEUROSURG-001',
      category: 'neurosurgical-high-risk',
      priority: 'high',
      description: 'High-risk Canadian CT Head criterion met \u2014 immediate CT head required.',
      suggestedAction:
        'Perform urgent non-contrast CT head within 1 hour and maintain neurological observations.'
    });
  }
  if (ev.totalScore >= 1 && ev.totalScore < 3) {
    flags.push({
      id: 'F-CCHR-MED-001',
      category: 'ct-head-indicated',
      priority: 'medium',
      description: 'Medium-risk Canadian CT Head criterion met \u2014 CT head indicated.',
      suggestedAction:
        'Arrange non-contrast CT head and observe clinically until imaging is reviewed.'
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
