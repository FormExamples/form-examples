import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluatePolst } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluatePolst>,
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.conflict) {
    flags.push({
      id: 'F-POLST-CONFLICT-001',
      category: 'cpr-treatment-conflict',
      priority: 'high',
      description:
        'Inconsistent orders: Attempt CPR (Section A) cannot be paired with Comfort-Focused or Selective Treatment (Section B).',
      suggestedAction:
        'Clarify goals of care with patient/surrogate and align Section A and Section B before signing.'
    });
  }
  if (ev.clinicianSigned === 'no' || ev.patientOrSurrogateSigned === 'no') {
    flags.push({
      id: 'F-POLST-UNSIGNED-001',
      category: 'missing-statutory-signature',
      priority: 'high',
      description:
        'Required clinician or patient/surrogate signature is absent — EMS cannot honour an unsigned POLST.',
      suggestedAction:
        'Obtain both clinician (MD/DO/NP/PA per state law) and patient/surrogate signatures and dates.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing POLST element(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction: 'Complete Sections A, B, D, and both signature confirmations.'
    });
  }
  return flags;
}
