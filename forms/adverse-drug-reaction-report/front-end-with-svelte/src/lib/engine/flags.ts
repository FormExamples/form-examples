import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 1 && (riskBand === 'definite-adr' || riskBand === 'probable-adr')) {
    flags.push({
      id: 'F-ADR-SERIOUS-001',
      category: 'expedited-regulatory-report',
      priority: 'high',
      description:
        'Probable or definite adverse drug reaction \u2014 update patient allergy/adverse-reaction record and submit Yellow Card / MedWatch report.',
      suggestedAction:
        'Record reaction details in EHR allergy banner and report to MHRA Yellow Card / FDA MedWatch / local pharmacovigilance.'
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
