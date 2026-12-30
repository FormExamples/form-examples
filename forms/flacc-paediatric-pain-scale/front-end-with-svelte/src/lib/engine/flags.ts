import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 7) {
    flags.push({
      id: 'F-FLACC-SEV-001',
      category: 'severe-paediatric-pain',
      priority: 'high',
      description: 'Severe paediatric pain recorded (FLACC >= 7).',
      suggestedAction:
        'Provide immediate analgesia and senior paediatric review, and reassess within 15\u201330 minutes.'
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
