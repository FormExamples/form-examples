import type { EligibleConditionCode, Fp92aApplication } from './types';

/**
 * How far a selected condition meets the published wording:
 * 'confirmed' - it does; 'excluded' - an answer rules it out;
 * 'needs-detail' - an answer the wording depends on is still missing.
 */
export type ConditionStatus = 'confirmed' | 'excluded' | 'needs-detail';

/** The wording depends on one yes / no answer. */
function fromAnswer(answer: string): ConditionStatus {
  if (answer === 'yes') return 'confirmed';
  return answer === 'no' ? 'excluded' : 'needs-detail';
}

export function conditionStatus(
  code: EligibleConditionCode,
  data: Fp92aApplication
): ConditionStatus {
  switch (code) {
    case 'permanent-fistula':
      return data.fistulaSite && data.applianceType ? 'confirmed' : 'needs-detail';
    case 'hypoadrenalism':
      return fromAnswer(data.hypoadrenalismSubstitutionTherapy);
    case 'diabetes-mellitus-not-diet-only':
      if (data.diabetesTreatmentMode === 'diet-only') return 'excluded';
      return data.diabetesTreatmentMode ? 'confirmed' : 'needs-detail';
    case 'myxoedema':
      return fromAnswer(data.myxoedemaThyroidReplacement);
    case 'epilepsy-on-anticonvulsant':
      return fromAnswer(data.continuousAnticonvulsantTherapy);
    case 'continuing-physical-disability':
      if (data.cannotLeaveHomeUnaided === 'no' || data.disabilityPermanent === 'no') {
        return 'excluded';
      }
      return data.cannotLeaveHomeUnaided === 'yes' && data.disabilityPermanent === 'yes'
        ? 'confirmed'
        : 'needs-detail';
    case 'cancer-or-effects':
      return data.cancerTreatmentPhase && data.histologyConfirmed === 'yes'
        ? 'confirmed'
        : 'needs-detail';
    case 'diabetes-insipidus-or-hypopituitarism':
    case 'hypoparathyroidism':
    case 'myasthenia-gravis':
      return 'confirmed';
  }
}

/** The selected conditions with a given status, in the order of the form. */
export function conditionsWithStatus(
  data: Fp92aApplication,
  status: ConditionStatus
): EligibleConditionCode[] {
  return data.conditions.filter((code) => conditionStatus(code, data) === status);
}
