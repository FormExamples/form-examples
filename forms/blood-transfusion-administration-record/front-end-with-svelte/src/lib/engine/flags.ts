import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateTransfusion } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateTransfusion>,
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'stop-emergency-reaction') {
    flags.push({
      id: 'F-BT-STOP-001',
      category: 'acute-transfusion-reaction',
      priority: 'high',
      description: 'Suspected severe acute transfusion reaction — STOP transfusion immediately!',
      suggestedAction:
        'Stop transfusion, keep IV line open with 0.9% NaCl via new giving set, call emergency medical review, repeat identity check, return pack to blood bank, and report to SHOT/haemovigilance.'
    });
  }
  if (ev.checksFailed > 0) {
    flags.push({
      id: 'F-BT-CHECK-001',
      category: 'bedside-check-failure',
      priority: 'high',
      description: `${ev.checksFailed} mandatory bedside transfusion safety check(s) failed — risk of Wrong Blood in Tube / ABO incompatibility.`,
      suggestedAction:
        'DO NOT transfuse. Quarantine the unit, contact the transfusion laboratory immediately, and raise a haemovigilance incident.'
    });
  }
  if (ev.fifteenMinObsRecorded === 'no') {
    flags.push({
      id: 'F-BT-OBS15-001',
      category: 'other',
      priority: 'medium',
      description:
        '15-minute post-start observations were not recorded — an early transfusion reaction may be missed.',
      suggestedAction:
        'Record a full set of observations now, review the patient, and report the omission.'
    });
  }
  if (ev.withinFourHourWindow === 'no') {
    flags.push({
      id: 'F-BT-4HR-001',
      category: 'four-hour-breach',
      priority: 'medium',
      description:
        'Transfusion exceeded the 4-hour maximum administration window from cold-storage removal.',
      suggestedAction:
        'Stop the remaining unit immediately due to bacterial proliferation risk and inform transfusion lab.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing transfusion safety item(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction: 'Complete all bedside checks and observation records before signing off.'
    });
  }
  return flags;
}
