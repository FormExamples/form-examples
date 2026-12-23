/** The wording depends on one yes / no answer. */
function fromAnswer(answer) {
  if (answer === 'yes') return 'confirmed';
  return answer === 'no' ? 'excluded' : 'needs-detail';
}

export function conditionStatus(code, data) {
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
export function conditionsWithStatus(data, status) {
  return data.conditions.filter((code) => conditionStatus(code, data) === status);
}
