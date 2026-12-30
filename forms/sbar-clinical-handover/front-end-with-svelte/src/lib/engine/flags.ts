import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateSbar } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateSbar>,
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'immediate-escalation') {
    flags.push({
      id: 'F-SBAR-IMM-001',
      category: 'immediate-bedside-escalation',
      priority: 'high',
      description: 'Immediate emergency clinical escalation requested via SBAR.',
      suggestedAction:
        'Confirm senior clinician is attending at the bedside now; call 2222 / emergency response if no immediate answer.'
    });
  }
  if (ev.readBackConfirmed === 'no') {
    flags.push({
      id: 'F-SBAR-READBACK-001',
      category: 'missing-read-back',
      priority: 'medium',
      description: 'Closed-loop read-back has not been confirmed with the receiving clinician.',
      suggestedAction:
        'Ask the receiving clinician to read back the key actions, timeframe, and responsibility.'
    });
  }
  if (ev.criticalResultsPending === 'yes') {
    flags.push({
      id: 'F-SBAR-PENDING-001',
      category: 'pending-critical-results',
      priority: 'medium',
      description:
        'Outstanding critical lab or imaging results require explicit ownership on handover.',
      suggestedAction:
        'Name the receiving clinician responsible for chasing and acting on each pending critical result.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing SBAR handover element(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction: 'Complete all four SBAR sections, urgency level, and closed-loop read-back.'
    });
  }
  return flags;
}
