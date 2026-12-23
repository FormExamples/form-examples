// Plain-JavaScript / JSDoc type definitions mirroring the SvelteKit
// `src/lib/engine/types.ts` data model for the Ergonomic Assessment form.
//
// Builds and exports the canonical empty AssessmentData shape used by the
// wizard. Newly-added fields automatically default correctly when older
// saved state is rehydrated from localStorage.

/**
 * @typedef {'male' | 'female' | 'other' | ''} Sex
 * @typedef {'yes' | 'no' | ''} YesNo
 */

/**
 * @typedef {Object} Demographics
 * @property {string} givenName
 * @property {string} familyName
 * @property {string} dateOfBirth
 * @property {Sex} sex
 * @property {string} occupation
 * @property {string} employer
 * @property {string} jobTitle
 * @property {number | null} yearsInRole
 */

/**
 * @typedef {Object} WorkstationSetup
 * @property {'too-low' | 'correct' | 'too-high' | ''} deskHeight
 * @property {'fixed' | 'adjustable' | 'standing-desk' | 'other' | ''} chairType
 * @property {YesNo} chairAdjustability
 * @property {'too-close' | 'correct' | 'too-far' | ''} monitorPosition
 * @property {'less-than-40cm' | '40-70cm' | 'more-than-70cm' | ''} monitorDistance
 * @property {'below-eye-level' | 'at-eye-level' | 'above-eye-level' | ''} monitorHeight
 * @property {'correct' | 'too-high' | 'too-far' | 'angled-incorrectly' | ''} keyboardPlacement
 * @property {'beside-keyboard' | 'too-far' | 'awkward-reach' | ''} mousePlacement
 * @property {'adequate' | 'too-bright' | 'too-dim' | 'glare-present' | ''} lighting
 * @property {'comfortable' | 'too-hot' | 'too-cold' | ''} temperature
 */

/**
 * @typedef {Object} PostureAssessment
 * @property {'upright' | 'slouched' | 'leaning-forward' | 'reclined' | ''} sittingPosture
 * @property {'upright' | 'leaning' | 'asymmetric' | 'not-applicable' | ''} standingPosture
 * @property {'neutral' | 'flexed-0-20' | 'flexed-20-plus' | 'extended' | 'twisted' | ''} neckAngle
 * @property {'neutral' | 'flexed-0-20' | 'flexed-20-60' | 'flexed-60-plus' | 'twisted' | ''} trunkAngle
 * @property {'neutral' | 'raised' | 'abducted' | 'flexed' | ''} shoulderPosition
 * @property {'neutral' | 'flexed' | 'extended' | 'ulnar-deviated' | 'radial-deviated' | ''} wristDeviation
 * @property {number | null} neckScore
 * @property {number | null} trunkScore
 * @property {number | null} legScore
 * @property {number | null} upperArmScore
 * @property {number | null} lowerArmScore
 * @property {number | null} wristScore
 */

/**
 * @typedef {Object} RepetitiveTasks
 * @property {string} taskDescription
 * @property {'rarely' | 'occasionally' | 'frequently' | 'constantly' | ''} frequency
 * @property {'less-than-1hr' | '1-2hrs' | '2-4hrs' | 'more-than-4hrs' | ''} durationPerSession
 * @property {'none' | 'light' | 'moderate' | 'heavy' | ''} forceRequired
 * @property {YesNo} vibrationExposure
 * @property {number | null} cycleTimeSeconds
 * @property {YesNo} staticPosture
 * @property {YesNo} repeatedSmallMovements
 * @property {YesNo} rapidPostureChange
 */

/**
 * @typedef {Object} ManualHandling
 * @property {'none' | 'occasional' | 'frequent' | 'constant' | ''} liftingFrequency
 * @property {number | null} loadWeightKg
 * @property {YesNo} shockForce
 * @property {'good' | 'fair' | 'poor' | 'unacceptable' | ''} couplingQuality
 * @property {number | null} carryDistanceMetres
 * @property {'none' | 'light' | 'moderate' | 'heavy' | ''} pushPullForces
 * @property {YesNo} teamLifting
 * @property {YesNo} mechanicalAidsAvailable
 */

/**
 * @typedef {Object} CurrentSymptoms
 * @property {string[]} painLocations
 * @property {number | null} painSeverity
 * @property {string} onsetDate
 * @property {'less-than-1-week' | '1-4-weeks' | '1-3-months' | '3-6-months' | 'more-than-6-months' | ''} duration
 * @property {string} aggravatingFactors
 * @property {string} relievingFactors
 * @property {'none' | 'mild' | 'moderate' | 'severe' | 'unable-to-work' | ''} impactOnWork
 */

/**
 * @typedef {Object} MedicalHistory
 * @property {string[]} musculoskeletalConditions
 * @property {string} previousInjuries
 * @property {string} surgeries
 * @property {YesNo} chronicPain
 * @property {YesNo} rsiCarpalTunnel
 * @property {YesNo} backProblems
 */

/**
 * @typedef {Object} CurrentInterventions
 * @property {string[]} ergonomicEquipment
 * @property {YesNo} physiotherapy
 * @property {YesNo} occupationalTherapy
 * @property {string} workplaceAdjustments
 * @property {string} medications
 */

/**
 * @typedef {Object} PsychosocialFactors
 * @property {'very-satisfied' | 'satisfied' | 'neutral' | 'dissatisfied' | 'very-dissatisfied' | ''} jobSatisfaction
 * @property {'manageable' | 'slightly-heavy' | 'heavy' | 'excessive' | ''} workload
 * @property {'low' | 'moderate' | 'high' | 'very-high' | ''} stressLevel
 * @property {'regular' | 'occasional' | 'rarely' | 'none' | ''} breaksTaken
 * @property {'high' | 'moderate' | 'low' | 'none' | ''} autonomy
 * @property {'excellent' | 'good' | 'fair' | 'poor' | ''} employerSupport
 */

/**
 * @typedef {Object} Recommendations
 * @property {string} equipmentChanges
 * @property {string} workstationModifications
 * @property {string} trainingRequired
 * @property {string} breakSchedule
 * @property {string} followUpDate
 * @property {string} referrals
 */

/**
 * @typedef {Object} AssessmentData
 * @property {Demographics} demographics
 * @property {WorkstationSetup} workstationSetup
 * @property {PostureAssessment} postureAssessment
 * @property {RepetitiveTasks} repetitiveTasks
 * @property {ManualHandling} manualHandling
 * @property {CurrentSymptoms} currentSymptoms
 * @property {MedicalHistory} medicalHistory
 * @property {CurrentInterventions} currentInterventions
 * @property {PsychosocialFactors} psychosocialFactors
 * @property {Recommendations} recommendations
 */

/**
 * @typedef {Object} FiredRule
 * @property {string} id
 * @property {string} system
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
 * @typedef {Object} GradingResult
 * @property {number | null} rebaScore null while an input is unanswered
 * @property {number} minimumScore the least score still possible
 * @property {string} riskLevel '' while only the lowest level is supported
 * @property {boolean} provisional
 * @property {string[]} missingItems
 * @property {FiredRule[]} firedRules
 * @property {AdditionalFlag[]} additionalFlags
 * @property {string} timestamp
 */

/**
 * Build a fresh, fully-blank assessment.
 * Strings default to `''`; numeric fields default to `null`; lists default to `[]`.
 * @returns {AssessmentData}
 */
function emptyAssessment() {
  return {
    demographics: {
      givenName: '',
      familyName: '',
      dateOfBirth: '',
      sex: '',
      occupation: '',
      employer: '',
      jobTitle: '',
      yearsInRole: null
    },
    workstationSetup: {
      deskHeight: '',
      chairType: '',
      chairAdjustability: '',
      monitorPosition: '',
      monitorDistance: '',
      monitorHeight: '',
      keyboardPlacement: '',
      mousePlacement: '',
      lighting: '',
      temperature: ''
    },
    postureAssessment: {
      sittingPosture: '',
      standingPosture: '',
      neckAngle: '',
      trunkAngle: '',
      shoulderPosition: '',
      wristDeviation: '',
      neckScore: null,
      trunkScore: null,
      legScore: null,
      upperArmScore: null,
      lowerArmScore: null,
      wristScore: null
    },
    repetitiveTasks: {
      taskDescription: '',
      frequency: '',
      durationPerSession: '',
      forceRequired: '',
      vibrationExposure: '',
      cycleTimeSeconds: null,
      staticPosture: '',
      repeatedSmallMovements: '',
      rapidPostureChange: ''
    },
    manualHandling: {
      liftingFrequency: '',
      loadWeightKg: null,
      shockForce: '',
      couplingQuality: '',
      carryDistanceMetres: null,
      pushPullForces: '',
      teamLifting: '',
      mechanicalAidsAvailable: ''
    },
    currentSymptoms: {
      painLocations: [],
      painSeverity: null,
      onsetDate: '',
      duration: '',
      aggravatingFactors: '',
      relievingFactors: '',
      impactOnWork: ''
    },
    medicalHistory: {
      musculoskeletalConditions: [],
      previousInjuries: '',
      surgeries: '',
      chronicPain: '',
      rsiCarpalTunnel: '',
      backProblems: ''
    },
    currentInterventions: {
      ergonomicEquipment: [],
      physiotherapy: '',
      occupationalTherapy: '',
      workplaceAdjustments: '',
      medications: ''
    },
    psychosocialFactors: {
      jobSatisfaction: '',
      workload: '',
      stressLevel: '',
      breaksTaken: '',
      autonomy: '',
      employerSupport: ''
    },
    recommendations: {
      equipmentChanges: '',
      workstationModifications: '',
      trainingRequired: '',
      breakSchedule: '',
      followUpDate: '',
      referrals: ''
    }
  };
}

/** REBA risk level label. */
function rebaRiskLevel(score) {
  if (score <= 1) return 'Negligible risk';
  if (score <= 3) return 'Low risk';
  if (score <= 7) return 'Medium risk';
  if (score <= 10) return 'High risk';
  return 'Very high risk';
}

/** Heading for a result: the score and level, "At least" while provisional, or "Incomplete". */
function rebaResultLabel(result) {
  if (result.riskLevel === '') return 'Incomplete';
  if (result.provisional) return `At least REBA ${result.minimumScore} - ${result.riskLevel}`;
  return `REBA ${result.rebaScore} - ${result.riskLevel}`;
}

/** What the result asks for, in the published action levels. */
function rebaResultAction(result) {
  const missing = `REBA inputs not recorded: ${result.missingItems.length} of 12`;
  if (result.riskLevel === '') return `No risk level yet. ${missing}`;
  const action = rebaActionLevel(result.riskLevel);
  return result.provisional ? `${action}. Provisional. ${missing}` : action;
}

/** Action level description for a given REBA risk level. */
function rebaActionLevel(riskLevel) {
  switch (riskLevel) {
    case 'Negligible risk':
      return 'No action required';
    case 'Low risk':
      return 'Action may be necessary';
    case 'Medium risk':
      return 'Action necessary';
    case 'High risk':
      return 'Action necessary soon';
    case 'Very high risk':
      return 'Immediate action required';
    default:
      return 'Incomplete';
  }
}

/** REBA risk-level CSS class. */
function rebaRiskClass(riskLevel) {
  return riskLevel === '' ? '' : `risk-${riskLevel.replace(' risk', '').toLowerCase().replace(' ', '-')}`;
}

export {
  emptyAssessment,
  rebaRiskLevel,
  rebaRiskClass,
  rebaResultLabel,
  rebaResultAction,
  rebaActionLevel
};
