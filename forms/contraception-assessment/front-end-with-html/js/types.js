// Plain-JavaScript / JSDoc type definitions mirroring the SvelteKit
// `src/lib/engine/types.ts` data model for the Contraception Assessment.
//
// This file builds and exports the canonical empty AssessmentData shape used
// by the wizard, so that newly-added fields automatically default correctly
// when older saved state is rehydrated from localStorage.

/**
 * @typedef {'yes' | 'no' | ''} YesNo
 * @typedef {'male' | 'female' | 'other' | ''} Sex
 * @typedef {'never' | 'former' | 'current-light' | 'current-heavy' | ''} SmokingStatus
 * @typedef {'none' | 'occasional' | 'moderate' | 'heavy' | ''} AlcoholUse
 * @typedef {'none' | 'cannabis' | 'recreational' | 'iv-drug-use' | ''} DrugUse
 * @typedef {'light' | 'moderate' | 'heavy' | 'very-heavy' | ''} FlowHeaviness
 * @typedef {'none' | 'mild' | 'moderate' | 'severe' | ''} Dysmenorrhea
 * @typedef {'low' | 'moderate' | 'high' | 'very-high' | ''} EfficacyPriority
 * @typedef {'low' | 'moderate' | 'high' | 'very-high' | ''} ConveniencePriority
 * @typedef {'low' | 'moderate' | 'high' | 'very-high' | ''} PeriodControlPriority
 * @typedef {'low' | 'moderate' | 'high' | 'very-high' | ''} FertilityReturnPriority
 * @typedef {'no-preference' | 'prefer-hormone-free' | 'prefer-hormonal' | ''} HormoneFreePreference
 * @typedef {'yes-soon' | 'yes-future' | 'unsure' | 'no' | ''} DesireForChildren
 * @typedef {'within-1-year' | '1-3-years' | '3-5-years' | '5-plus-years' | 'not-applicable' | ''} Timeframe
 * @typedef {'involved' | 'not-involved' | 'not-applicable' | ''} PartnerInvolvement
 * @typedef {'completed' | 'partial' | 'none' | 'unsure' | ''} HPVVaccination
 * @typedef {1 | 2 | 3 | 4} UKMECCategory
 * @typedef {'combined-oral' | 'progestogen-only-pill' | 'injectable' |
 *           'implant' | 'copper-iud' | 'lng-ius' | 'patch' | 'vaginal-ring' |
 *           'barrier' | 'natural-methods' | 'sterilisation' | 'none' | ''} ContraceptiveMethod
 */

/**
 * Build a fresh, fully-blank assessment.
 * Strings default to `''`; numeric fields default to `null`.
 * @returns {Object}
 */
function emptyAssessment() {
  return {
    demographics: {
      givenName: '',
      familyName: '',
      dateOfBirth: '',
      sex: ''
    },
    reproductiveHistory: {
      gravida: null,
      para: null,
      lastDeliveryDate: '',
      breastfeeding: '',
      pregnancyIntention: ''
    },
    menstrualHistory: {
      cycleLength: null,
      cycleDuration: null,
      flowHeaviness: '',
      dysmenorrhea: '',
      lastMenstrualPeriod: ''
    },
    currentContraception: {
      currentMethod: '',
      durationOfUse: '',
      reasonForChange: '',
      sideEffects: ''
    },
    medicalHistory: {
      hypertension: '',
      migraineWithAura: '',
      dvtHistory: '',
      breastCancer: '',
      liverDisease: '',
      diabetes: '',
      epilepsy: '',
      hiv: '',
      stiHistory: ''
    },
    cardiovascularRisk: {
      bmi: null,
      smoking: '',
      bloodPressureSystolic: null,
      bloodPressureDiastolic: null,
      familyHistoryCVD: '',
      lipidDisorders: ''
    },
    lifestyleFactors: {
      smokingStatus: '',
      alcoholUse: '',
      drugUse: '',
      occupation: '',
      travelPlans: ''
    },
    preferencesPriorities: {
      preferredMethod: '',
      efficacyPriority: '',
      conveniencePriority: '',
      periodControlPriority: '',
      fertilityReturnPriority: '',
      hormoneFreePreference: ''
    },
    breastCervicalScreening: {
      lastBreastScreening: '',
      lastCervicalScreening: '',
      hpvVaccination: ''
    },
    familyPlanningGoals: {
      desireForChildren: '',
      timeframe: '',
      partnerInvolvement: ''
    }
  };
}

/** Calculate age from date-of-birth string (YYYY-MM-DD). Returns null if invalid. */
function calculateAge(dob) {
  if (!dob) return null;
  const birth = new Date(dob);
  if (isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

/** Whole days since a date, or null when it is blank or not a date. */
function daysSince(date) {
  if (!date) return null;
  const then = new Date(date).getTime();
  return isNaN(then) ? null : Math.floor((Date.now() - then) / (1000 * 60 * 60 * 24));
}

/**
 * UKMEC category label.
 *   1 = No restriction (method can be used in any circumstances)
 *   2 = Advantages outweigh risks (method can generally be used)
 *   3 = Risks outweigh advantages (method not usually recommended)
 *   4 = Unacceptable health risk (method should not be used)
 */
function ukmecCategory(category) {
  switch (category) {
    case 1:
      return 'No restriction';
    case 2:
      return 'Advantages outweigh risks';
    case 3:
      return 'Risks outweigh advantages';
    case 4:
      return 'Unacceptable health risk';
  }
}

/** Short label for a method or overall result: "UKMEC 3", "At least UKMEC 3" or "Incomplete". */
function ukmecShortLabel(category, status) {
  if (status === 'not-covered') return 'Not covered by UKMEC';
  if (category === null) return 'Incomplete';
  return status === 'at-least' ? `At least UKMEC ${category}` : `UKMEC ${category}`;
}

/** Status of the overall result, for the same labels. */
function overallStatus(result) {
  if (result.overallHighestCategory === null) return 'incomplete';
  return result.provisional ? 'at-least' : 'final';
}

/** UKMEC category label for display. */
function ukmecLabel(category, status) {
  const label = ukmecShortLabel(category, status);
  return category === null ? label : `${label} - ${ukmecCategory(category)}`;
}

/** CSS class hint for a UKMEC-category badge. */
function ukmecBadgeClass(category) {
  return category === null ? '' : `ukmec-cat-${category}`;
}

export {
  emptyAssessment,
  calculateAge,
  daysSince,
  ukmecCategory,
  ukmecShortLabel,
  overallStatus,
  ukmecLabel,
  ukmecBadgeClass
};
