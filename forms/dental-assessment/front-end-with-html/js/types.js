// Plain-JavaScript / JSDoc type definitions mirroring the SvelteKit
// `src/lib/engine/types.ts` data model for the Dental Assessment form.
//
// This file builds and exports the canonical empty AssessmentData shape
// used by the wizard, so that newly-added fields automatically default
// correctly when older saved state is rehydrated from localStorage.

/**
 * @typedef {'male' | 'female' | 'other' | ''} Sex
 * @typedef {'yes' | 'no' | ''} YesNo
 * @typedef {'none' | 'mild' | 'moderate' | 'severe' | ''} AnxietyLevel
 * @typedef {'every-6-months' | 'annually' | 'rarely' | 'never' | ''} VisitFrequency
 * @typedef {'twice-daily' | 'once-daily' | 'occasionally' | 'rarely' | ''} BrushingFrequency
 * @typedef {'daily' | 'occasionally' | 'rarely' | 'never' | ''} FlossingFrequency
 * @typedef {'none' | 'horizontal' | 'vertical' | 'combined' | ''} BoneLossPattern
 * @typedef {'class-I' | 'class-II' | 'class-III' | ''} OcclusionClass
 * @typedef {'good' | 'fair' | 'poor' | ''} OralHygieneIndex
 * @typedef {'type1' | 'type2' | ''} DiabetesType
 */

/**
 * @typedef {Object} Demographics
 * @property {string} givenName
 * @property {string} familyName
 * @property {string} dateOfBirth
 * @property {Sex} sex
 * @property {string} emergencyContactName
 * @property {string} emergencyContactPhone
 */

/**
 * @typedef {Object} ChiefComplaint
 * @property {string} primaryConcern
 * @property {string} painLocation
 * @property {number | null} painSeverity
 * @property {string} painOnset
 * @property {string} painDuration
 */

/**
 * @typedef {Object} DentalHistory
 * @property {string} lastDentalVisit
 * @property {VisitFrequency} visitFrequency
 * @property {BrushingFrequency} brushingFrequency
 * @property {FlossingFrequency} flossingFrequency
 * @property {AnxietyLevel} dentalAnxietyLevel
 */

/**
 * @typedef {Object} DMFTAssessment
 * @property {number | null} decayedTeeth
 * @property {number | null} missingTeeth
 * @property {number | null} filledTeeth
 * @property {string} toothChartNotes
 */

/**
 * @typedef {Object} PeriodontalAssessment
 * @property {YesNo} gumBleeding
 * @property {YesNo} pocketDepthsAboveNormal
 * @property {string} pocketDepthDetails
 * @property {YesNo} gumRecession
 * @property {string} gumRecessionDetails
 * @property {YesNo} toothMobility
 * @property {string} mobilityDetails
 * @property {YesNo} furcationInvolvement
 * @property {string} furcationDetails
 */

/**
 * @typedef {Object} OralExamination
 * @property {string} softTissueFindings
 * @property {YesNo} tmjPain
 * @property {YesNo} tmjClicking
 * @property {YesNo} tmjLimitedOpening
 * @property {OcclusionClass} occlusion
 * @property {OralHygieneIndex} oralHygieneIndex
 */

/**
 * @typedef {Object} MedicalHistory
 * @property {YesNo} cardiovascularDisease
 * @property {string} cardiovascularDetails
 * @property {YesNo} diabetes
 * @property {DiabetesType} diabetesType
 * @property {YesNo} diabetesControlled
 * @property {YesNo} bleedingDisorder
 * @property {string} bleedingDetails
 * @property {YesNo} bisphosphonateUse
 * @property {string} bisphosphonateDetails
 * @property {YesNo} radiationTherapyHeadNeck
 * @property {string} radiationDetails
 * @property {YesNo} immunosuppression
 * @property {string} immunosuppressionDetails
 */

/**
 * @typedef {Object} CurrentMedications
 * @property {YesNo} anticoagulantUse
 * @property {string} anticoagulantType
 * @property {YesNo} bisphosphonateCurrentUse
 * @property {string} bisphosphonateName
 * @property {YesNo} immunosuppressantUse
 * @property {string} immunosuppressantName
 * @property {YesNo} allergyToAnaesthetics
 * @property {string} anaestheticAllergyDetails
 * @property {string} otherMedications
 */

/**
 * @typedef {Object} RadiographicFindings
 * @property {string} panoramicFindings
 * @property {string} periapicalFindings
 * @property {string} bitewingFindings
 * @property {BoneLossPattern} boneLossPattern
 * @property {string} boneLossDetails
 */

/**
 * @typedef {Object} AssessmentData
 * @property {Demographics} demographics
 * @property {ChiefComplaint} chiefComplaint
 * @property {DentalHistory} dentalHistory
 * @property {DMFTAssessment} dmftAssessment
 * @property {PeriodontalAssessment} periodontalAssessment
 * @property {OralExamination} oralExamination
 * @property {MedicalHistory} medicalHistory
 * @property {CurrentMedications} currentMedications
 * @property {RadiographicFindings} radiographicFindings
 */

/**
 * @typedef {'caries-free' | 'very-low' | 'low' | 'moderate' | 'high' | 'very-high'} DMFTCategory
 */

/**
 * @typedef {Object} FiredRule
 * @property {string} id
 * @property {string} system
 * @property {string} description
 * @property {DMFTCategory} category
 */

/**
 * @typedef {Object} AdditionalFlag
 * @property {string} id
 * @property {string} category
 * @property {string} message
 * @property {'high' | 'medium' | 'low'} priority
 */

/**
 * @typedef {Object} DMFTScore
 * @property {number | null} dmftScore
 * @property {number} enteredTotal
 * @property {DMFTCategory | ''} dmftCategory
 * @property {boolean} provisional
 */

/**
 * @typedef {Object} GradingResult
 * @property {number | null} dmftScore - 0-28, null until all three counts are entered
 * @property {number} enteredTotal - sum of the counts entered so far
 * @property {DMFTCategory | ''} dmftCategory
 * @property {boolean} provisional - group already reached although a count is blank
 * @property {FiredRule[]} firedRules
 * @property {AdditionalFlag[]} additionalFlags
 * @property {string} timestamp
 */

/**
 * Build a fresh, fully-blank assessment.
 * Strings default to `''`; numeric fields default to `null`.
 * @returns {AssessmentData}
 */
function emptyAssessment() {
  return {
    demographics: {
      givenName: '',
      familyName: '',
      dateOfBirth: '',
      sex: '',
      emergencyContactName: '',
      emergencyContactPhone: ''
    },
    chiefComplaint: {
      primaryConcern: '',
      painLocation: '',
      painSeverity: null,
      painOnset: '',
      painDuration: ''
    },
    dentalHistory: {
      lastDentalVisit: '',
      visitFrequency: '',
      brushingFrequency: '',
      flossingFrequency: '',
      dentalAnxietyLevel: ''
    },
    dmftAssessment: {
      decayedTeeth: null,
      missingTeeth: null,
      filledTeeth: null,
      toothChartNotes: ''
    },
    periodontalAssessment: {
      gumBleeding: '',
      pocketDepthsAboveNormal: '',
      pocketDepthDetails: '',
      gumRecession: '',
      gumRecessionDetails: '',
      toothMobility: '',
      mobilityDetails: '',
      furcationInvolvement: '',
      furcationDetails: ''
    },
    oralExamination: {
      softTissueFindings: '',
      tmjPain: '',
      tmjClicking: '',
      tmjLimitedOpening: '',
      occlusion: '',
      oralHygieneIndex: ''
    },
    medicalHistory: {
      cardiovascularDisease: '',
      cardiovascularDetails: '',
      diabetes: '',
      diabetesType: '',
      diabetesControlled: '',
      bleedingDisorder: '',
      bleedingDetails: '',
      bisphosphonateUse: '',
      bisphosphonateDetails: '',
      radiationTherapyHeadNeck: '',
      radiationDetails: '',
      immunosuppression: '',
      immunosuppressionDetails: ''
    },
    currentMedications: {
      anticoagulantUse: '',
      anticoagulantType: '',
      bisphosphonateCurrentUse: '',
      bisphosphonateName: '',
      immunosuppressantUse: '',
      immunosuppressantName: '',
      allergyToAnaesthetics: '',
      anaestheticAllergyDetails: '',
      otherMedications: ''
    },
    radiographicFindings: {
      panoramicFindings: '',
      periapicalFindings: '',
      bitewingFindings: '',
      boneLossPattern: '',
      boneLossDetails: ''
    }
  };
}

/** Teeth counted: the permanent teeth without the third molars. */
const DMFT_MAX = 28;

/** Caries-experience group for a DMFT total. The groups are this form's own. */
function getDMFTCategory(score) {
  if (score === 0) return 'caries-free';
  if (score <= 5) return 'very-low';
  if (score <= 10) return 'low';
  if (score <= 15) return 'moderate';
  if (score <= 20) return 'high';
  return 'very-high';
}

/**
 * Score the three DMFT counts. The total is `null` until all three are entered,
 * and when they add up to more teeth than are counted. A blank count can only
 * raise the total, so while one is blank the two lowest groups are withheld
 * (`''`) and a higher group is provisional.
 * @param {import('./types.js').DMFTAssessment} dmft
 * @returns {import('./types.js').DMFTScore}
 */
function scoreDMFT(dmft) {
  const counts = [dmft.decayedTeeth, dmft.missingTeeth, dmft.filledTeeth];
  const complete = counts.every((n) => n !== null && n !== undefined);
  const enteredTotal = counts.reduce((sum, n) => sum + (n ?? 0), 0);
  const inRange = enteredTotal <= DMFT_MAX;
  const group = getDMFTCategory(enteredTotal);
  const reassuring = group === 'caries-free' || group === 'very-low';
  const dmftCategory = !inRange || (!complete && reassuring) ? '' : group;
  return {
    dmftScore: complete && inRange ? enteredTotal : null,
    enteredTotal,
    dmftCategory,
    provisional: !complete && dmftCategory !== ''
  };
}

/** The DMFT total as shown to the reader. */
function dmftScoreText(result) {
  if (result.dmftScore !== null) return String(result.dmftScore);
  return result.provisional ? `At least ${result.enteredTotal}` : 'No total';
}

/** The caries-experience group as shown to the reader. */
function dmftCategoryText(category, provisional) {
  if (category === '') return 'Incomplete';
  return provisional ? `At least: ${dmftCategoryLabel(category)}` : dmftCategoryLabel(category);
}

/** A tooth count as shown to the reader. */
function countText(count) {
  return count === null || count === undefined ? 'not entered' : String(count);
}

/**
 * Friendly label for a DMFTCategory.
 * @param {DMFTCategory} category
 * @returns {string}
 */
function dmftCategoryLabel(category) {
  switch (category) {
    case 'caries-free': return 'Caries-Free (DMFT 0)';
    case 'very-low':    return 'Very Low (DMFT 1-5)';
    case 'low':         return 'Low (DMFT 6-10)';
    case 'moderate':    return 'Moderate (DMFT 11-15)';
    case 'high':        return 'High (DMFT 16-20)';
    case 'very-high':   return 'Very High (DMFT 21+)';
    default:            return '';
  }
}

/**
 * Short label of a DMFTCategory (for inline UI).
 * @param {DMFTCategory} category
 * @returns {string}
 */
function dmftScoreShortLabel(category) {
  switch (category) {
    case 'caries-free': return 'Caries-Free';
    case 'very-low':    return 'Very Low';
    case 'low':         return 'Low';
    case 'moderate':    return 'Moderate';
    case 'high':        return 'High';
    case 'very-high':   return 'Very High';
    default:            return '';
  }
}

/**
 * CSS class hint mapped from a DMFTCategory.
 * @param {DMFTCategory} category
 */
function dmftCategoryClass(category) {
  return category === '' ? '' : `score-${category}`;
}

export {
  DMFT_MAX,
  countText,
  dmftCategoryClass,
  dmftCategoryLabel,
  dmftCategoryText,
  dmftScoreShortLabel,
  dmftScoreText,
  emptyAssessment,
  getDMFTCategory,
  scoreDMFT
};
