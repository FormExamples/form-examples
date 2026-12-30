import type { AssessmentData, FiredRule } from './types.js';

// US National POLST (Portable Medical Orders) validity & consistency rules.
export function evaluatePolst(data: Partial<AssessmentData>) {
  const d = data || {};
  const ord = d.orders || ({} as Partial<AssessmentData['orders']>);
  const sig = d.signatures || ({} as Partial<AssessmentData['signatures']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  if (!ord.cprOrder) missingItems.push('Section A: CPR order');
  if (!ord.medicalInterventions) missingItems.push('Section B: Medical interventions');
  if (!ord.artificialNutrition) missingItems.push('Section C: Artificially administered nutrition');
  if (!sig.clinicianSigned) missingItems.push('Licensed healthcare professional signature');
  if (!sig.patientOrSurrogateSigned)
    missingItems.push('Patient or legally authorized surrogate signature');

  const conflict =
    ord.cprOrder === 'attempt-cpr' &&
    ord.medicalInterventions !== '' &&
    ord.medicalInterventions !== 'full-treatment';
  if (conflict) {
    firedRules.push({
      id: 'R-POLST-CONFLICT-01',
      instrument: 'polst-validation',
      points: 2,
      band: 'invalid-conflict-or-unsigned',
      category: 'order-conflict',
      description:
        'Section A selects Attempt CPR, which requires Section B to select Full Treatment per National POLST standards.'
    });
  }
  if (sig.clinicianSigned === 'no' || sig.patientOrSurrogateSigned === 'no') {
    firedRules.push({
      id: 'R-POLST-SIG-01',
      instrument: 'polst-validation',
      points: 2,
      band: 'invalid-conflict-or-unsigned',
      category: 'missing-signature',
      description:
        'Both clinician and patient/surrogate signatures are required for an actionable POLST order.'
    });
  }
  if (!conflict && ord.cprOrder === 'dnr') {
    firedRules.push({
      id: 'R-POLST-DNR-01',
      instrument: 'polst-validation',
      points: 1,
      band: 'valid-dnr-order',
      category: 'code-status',
      description: 'Actionable Do Not Attempt Resuscitation (DNR) portable medical order.'
    });
  } else if (!conflict && ord.cprOrder === 'attempt-cpr') {
    firedRules.push({
      id: 'R-POLST-FULL-01',
      instrument: 'polst-validation',
      points: 0,
      band: 'valid-full-code',
      category: 'code-status',
      description: 'Actionable Full Treatment / Attempt CPR portable medical order.'
    });
  }

  return {
    conflict,
    cprOrder: ord.cprOrder,
    medicalInterventions: ord.medicalInterventions,
    clinicianSigned: sig.clinicianSigned,
    patientOrSurrogateSigned: sig.patientOrSurrogateSigned,
    firedRules,
    missingItems
  };
}
