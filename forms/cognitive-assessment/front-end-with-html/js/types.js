// Plain-JavaScript / JSDoc type definitions mirroring the SvelteKit
// `src/lib/engine/types.ts` data model for the Cognitive Assessment form.
//
// This file builds and exports the canonical empty AssessmentData shape used
// by the wizard, so that newly-added fields automatically default correctly
// when older saved state is rehydrated from localStorage.

/**
 * @typedef {'male' | 'female' | 'other' | ''} Sex
 * @typedef {'yes' | 'no' | ''} YesNo
 * @typedef {'right' | 'left' | 'ambidextrous' | ''} Handedness
 * @typedef {'none' | 'primary' | 'secondary' | 'university' | 'postgraduate' | ''} EducationLevel
 * @typedef {'gp' | 'neurologist' | 'psychiatrist' | 'geriatrician' | 'self' | 'family' | 'other' | ''} ReferralSource
 * @typedef {'memory-concern' | 'confusion' | 'behavioural-change' | 'functional-decline' | 'screening' | 'follow-up' | 'other' | ''} ReferralReason
 * @typedef {'routine' | 'urgent' | 'emergency' | ''} Urgency
 * @typedef {'alone' | 'with-spouse' | 'with-family' | 'care-home' | 'assisted-living' | ''} LivingArrangement
 * @typedef {'independent' | 'needs-some-help' | 'needs-significant-help' | 'fully-dependent' | ''} ADLIndependence
 */

/**
 * @typedef {Object} Demographics
 * @property {string} givenName
 * @property {string} familyName
 * @property {string} dateOfBirth
 * @property {Sex} sex
 * @property {EducationLevel} educationLevel
 * @property {string} primaryLanguage
 * @property {Handedness} handedness
 */

/**
 * @typedef {Object} ReferralInformation
 * @property {ReferralSource} referralSource
 * @property {ReferralReason} referralReason
 * @property {string} referringClinician
 * @property {string} referralDate
 * @property {Urgency} urgency
 * @property {YesNo} previousCognitiveAssessment
 * @property {string} previousAssessmentDetails
 */

/**
 * MMSE score for an item is 0 (incorrect), 1 (correct), or null (unanswered).
 * @typedef {0 | 1 | null} ItemScore
 */

/**
 * @typedef {Object} OrientationScores
 * @property {ItemScore} year
 * @property {ItemScore} season
 * @property {ItemScore} date
 * @property {ItemScore} day
 * @property {ItemScore} month
 * @property {ItemScore} country
 * @property {ItemScore} county
 * @property {ItemScore} town
 * @property {ItemScore} hospital
 * @property {ItemScore} floor
 */

/**
 * @typedef {Object} RegistrationScores
 * @property {ItemScore} object1
 * @property {ItemScore} object2
 * @property {ItemScore} object3
 */

/**
 * @typedef {Object} AttentionScores
 * @property {ItemScore} serial1
 * @property {ItemScore} serial2
 * @property {ItemScore} serial3
 * @property {ItemScore} serial4
 * @property {ItemScore} serial5
 */

/**
 * @typedef {Object} RecallScores
 * @property {ItemScore} object1
 * @property {ItemScore} object2
 * @property {ItemScore} object3
 */

/**
 * @typedef {Object} LanguageScores
 * @property {ItemScore} naming1
 * @property {ItemScore} naming2
 * @property {ItemScore} repetition
 * @property {ItemScore} command1
 * @property {ItemScore} command2
 * @property {ItemScore} command3
 * @property {ItemScore} reading
 * @property {ItemScore} writing
 */

/**
 * @typedef {Object} VisuospatialScores
 * @property {ItemScore} copying
 */

/**
 * @typedef {Object} FunctionalHistory
 * @property {LivingArrangement} livingArrangement
 * @property {ADLIndependence} adlBathing
 * @property {ADLIndependence} adlDressing
 * @property {ADLIndependence} adlMeals
 * @property {ADLIndependence} adlMedications
 * @property {ADLIndependence} adlFinances
 * @property {ADLIndependence} adlTransport
 * @property {string} recentChanges
 * @property {string} safetyConerns
 * @property {YesNo} carersAvailable
 * @property {string} carerDetails
 */

/**
 * @typedef {Object} AssessmentData
 * @property {Demographics} demographics
 * @property {ReferralInformation} referralInformation
 * @property {OrientationScores} orientationScores
 * @property {RegistrationScores} registrationScores
 * @property {AttentionScores} attentionScores
 * @property {RecallScores} recallScores
 * @property {LanguageScores} languageScores
 * @property {LanguageScores} repetitionCommands
 * @property {VisuospatialScores} visuospatialScores
 * @property {FunctionalHistory} functionalHistory
 */

/**
 * @typedef {Object} FiredRule
 * @property {string} id
 * @property {string} domain
 * @property {string} description
 * @property {number} score
 */

/**
 * @typedef {Object} AdditionalFlag
 * @property {string} id
 * @property {string} category
 * @property {string} message
 * @property {'high' | 'medium' | 'low'} priority
 */

/**
 * @typedef {'Normal cognition' | 'Mild cognitive impairment' | 'Severe cognitive impairment'} MMSECategory
 */

/**
 * @typedef {Object} MMSEDomainScore
 * @property {string} domain
 * @property {number | null} scored - null while an item is unanswered
 * @property {number} highest - the most the domain could still score
 * @property {number} max
 */

/**
 * @typedef {Object} MMSEScore
 * @property {number | null} mmseScore - 0-30, null until all 30 items are answered
 * @property {number} highestTotal - correct items plus unanswered items
 * @property {number} answeredCount
 * @property {MMSECategory | ''} mmseCategoryLabel
 * @property {boolean} provisional - category already certain to be at least this severe
 */

/**
 * @typedef {MMSEScore & GradingDetail} GradingResult
 */

/**
 * @typedef {Object} GradingDetail
 * @property {FiredRule[]} firedRules
 * @property {AdditionalFlag[]} additionalFlags
 * @property {string} timestamp
 */

/**
 * Build a fresh, fully-blank assessment.
 * Strings default to `''`; numeric MMSE item scores default to `null`.
 * @returns {AssessmentData}
 */
function emptyAssessment() {
  return {
    demographics: {
      givenName: '',
      familyName: '',
      dateOfBirth: '',
      sex: '',
      educationLevel: '',
      primaryLanguage: '',
      handedness: ''
    },
    referralInformation: {
      referralSource: '',
      referralReason: '',
      referringClinician: '',
      referralDate: '',
      urgency: '',
      previousCognitiveAssessment: '',
      previousAssessmentDetails: ''
    },
    orientationScores: {
      year: null,
      season: null,
      date: null,
      day: null,
      month: null,
      country: null,
      county: null,
      town: null,
      hospital: null,
      floor: null
    },
    registrationScores: {
      object1: null,
      object2: null,
      object3: null
    },
    attentionScores: {
      serial1: null,
      serial2: null,
      serial3: null,
      serial4: null,
      serial5: null
    },
    recallScores: {
      object1: null,
      object2: null,
      object3: null
    },
    languageScores: {
      naming1: null,
      naming2: null,
      repetition: null,
      command1: null,
      command2: null,
      command3: null,
      reading: null,
      writing: null
    },
    repetitionCommands: {
      naming1: null,
      naming2: null,
      repetition: null,
      command1: null,
      command2: null,
      command3: null,
      reading: null,
      writing: null
    },
    visuospatialScores: {
      copying: null
    },
    functionalHistory: {
      livingArrangement: '',
      adlBathing: '',
      adlDressing: '',
      adlMeals: '',
      adlMedications: '',
      adlFinances: '',
      adlTransport: '',
      recentChanges: '',
      safetyConerns: '',
      carersAvailable: '',
      carerDetails: ''
    }
  };
}

/**
 * Calculate age from ISO date-of-birth string. Returns null if invalid.
 * @param {string} dob
 * @returns {number | null}
 */
function calculateAge(dob) {
  if (!dob) return null;
  const birth = new Date(dob);
  if (isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

/**
 * MMSE category (Tombaugh and McIntyre, 1992): 24-30 normal cognition, 18-23
 * mild impairment, 0-17 severe impairment.
 * @param {number} score
 * @returns {MMSECategory}
 */
function mmseCategory(score) {
  if (score >= 24) return 'Normal cognition';
  if (score >= 18) return 'Mild cognitive impairment';
  return 'Severe cognitive impairment';
}

/** The MMSE category as shown to the reader. */
function mmseCategoryText(category, provisional) {
  if (category === '') return 'Incomplete';
  return provisional ? `At least: ${category}` : category;
}

/** The MMSE total as shown to the reader. */
function mmseScoreText(result) {
  if (result.mmseScore !== null) return `${result.mmseScore} / 30`;
  return result.provisional ? `At most ${result.highestTotal} / 30` : 'No total';
}

/** CSS modifier class for the MMSE total badge. */
function mmseCategoryClass(category) {
  switch (category) {
    case 'Normal cognition':
      return 'cat-normal';
    case 'Mild cognitive impairment':
      return 'cat-mild';
    case 'Severe cognitive impairment':
      return 'cat-severe';
    default:
      return '';
  }
}

export {
  emptyAssessment,
  calculateAge,
  mmseCategory,
  mmseCategoryClass,
  mmseCategoryText,
  mmseScoreText
};
