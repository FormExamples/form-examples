import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    singleDoseMg: number | null;
    volumeMl: number | null;
    capped: boolean;
    unmeasurable: boolean;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.capped) {
    flags.push({
      id: 'F-PED-CAP-001',
      category: 'adult-max-dose-cap-applied',
      priority: 'high',
      description: `Weight-based calculation exceeded adult maximum single-dose ceiling — dose automatically capped at ${ev.singleDoseMg} mg (${ev.volumeMl} mL).`,
      suggestedAction:
        'Confirm adult ceiling dose in BNFc / Lexicomp and consider solid oral formulation if volume is large.'
    });
  }
  if (ev.unmeasurable) {
    flags.push({
      id: 'F-PED-VOL-001',
      category: 'other',
      priority: 'high',
      description: `Calculated volume ${ev.volumeMl} mL (${ev.singleDoseMg} mg) is below 0.1 mL and cannot be measured accurately.`,
      suggestedAction:
        'Use a more dilute preparation, and check weight, dose per kilogram and units with a second practitioner.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing paediatric dosing input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction:
        'Provide verified child weight (kg), mg/kg/day, frequency, adult cap, and suspension strength.'
    });
  }
  return flags;
}
