import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 4) {
    flags.push({
      id: 'F-ORB-MOD-001',
      category: 'modifiable-bleeding-risk',
      priority: 'high',
      description:
        'High ORBIT bleeding risk (>=4) \u2014 prioritize modifiable risk reduction rather than withholding stroke-preventing anticoagulation alone (NICE NG196).',
      suggestedAction:
        'Review concurrent antiplatelets/NSAIDs, investigate anaemia, optimize BP, and verify DOAC renal dosing.'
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
