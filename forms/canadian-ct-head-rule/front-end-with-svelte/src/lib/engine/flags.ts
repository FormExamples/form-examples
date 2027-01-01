import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  riskBand: string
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
  // The exclusion criteria are not asked, so a negative result must be confirmed.
  if (riskBand === 'no-ct-indicated') {
    flags.push({
      id: 'F-CCHR-EXCL-001',
      category: 'other',
      priority: 'medium',
      description:
        'Exclusion criteria are not asked. This negative result is valid only if none applies: age under 16, anticoagulant or bleeding disorder, seizure, GCS below 13, no LOC, amnesia or disorientation, no clear trauma, penetrating or depressed injury, focal deficit, unstable vital signs, injury over 24 hours ago, return visit, pregnancy.',
      suggestedAction:
        'Confirm that no exclusion criterion applies; anticoagulated patients and those with a seizure need separate imaging guidance (NICE NG232).'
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
