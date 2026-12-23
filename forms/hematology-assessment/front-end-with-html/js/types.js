// Plain-JavaScript / JSDoc type definitions mirroring the SvelteKit
// `src/lib/engine/types.ts` data model for the Hematology Assessment form.
//
// This file builds and exports the canonical empty AssessmentData shape used
// by the wizard, so that newly-added fields automatically default correctly
// when older saved state is rehydrated from localStorage.

/**
 * @typedef {'critical' | 'severeAbnormality' | 'moderateAbnormality' |
 *           'mildAbnormality' | 'normal' | 'draft'} AbnormalityLevel
 */

/**
 * @typedef {Object} PatientInformation
 * @property {string} patientName
 * @property {string} dateOfBirth
 * @property {string} medicalRecordNumber
 * @property {string} referringPhysician
 * @property {string} clinicalIndication
 * @property {string} specimenDate
 * @property {string} specimenType
 */

/**
 * @typedef {Object} BloodCountAnalysis
 * @property {number | null} hemoglobin
 * @property {number | null} hematocrit
 * @property {number | null} redBloodCellCount
 * @property {number | null} whiteBloodCellCount
 * @property {number | null} plateletCount
 * @property {number | null} meanCorpuscularVolume
 * @property {number | null} meanCorpuscularHemoglobin
 * @property {number | null} redCellDistributionWidth
 */

/**
 * @typedef {Object} CoagulationStudies
 * @property {number | null} prothrombinTime
 * @property {number | null} inr
 * @property {number | null} activatedPartialThromboplastinTime
 * @property {number | null} fibrinogen
 * @property {number | null} dDimer
 * @property {number | null} bleedingTime
 */

/**
 * @typedef {Object} PeripheralBloodFilm
 * @property {string} redCellMorphology
 * @property {string} whiteBloodCellDifferential
 * @property {string} plateletMorphology
 * @property {string} abnormalCellMorphology
 * @property {number | null} filmQuality
 * @property {string} filmComments
 */

/**
 * @typedef {Object} IronStudies
 * @property {number | null} serumIron
 * @property {number | null} totalIronBindingCapacity
 * @property {number | null} transferrinSaturation
 * @property {number | null} serumFerritin
 * @property {number | null} reticulocyteCount
 */

/**
 * @typedef {Object} HemoglobinopathyScreening
 * @property {string} hemoglobinElectrophoresis
 * @property {string} sickleCellScreen
 * @property {string} thalassemiaScreen
 * @property {string} hplcResults
 * @property {string} geneticTestingNotes
 */

/**
 * @typedef {Object} BoneMarrowAssessment
 * @property {string} aspirateFindings
 * @property {string} biopsyFindings
 * @property {number | null} cellularity
 * @property {string} cytogeneticsResults
 * @property {string} flowCytometryResults
 * @property {string} boneMarrowComments
 */

/**
 * @typedef {Object} TransfusionHistory
 * @property {string} previousTransfusions
 * @property {string} transfusionReactions
 * @property {string} bloodGroupType
 * @property {string} antibodyScreen
 * @property {string} crossmatchResults
 */

/**
 * @typedef {Object} TreatmentMedications
 * @property {string} currentMedications
 * @property {string} chemotherapyRegimen
 * @property {string} anticoagulantTherapy
 * @property {string} ironTherapy
 * @property {string} treatmentResponse
 * @property {string} adverseEffects
 */

/**
 * @typedef {Object} ClinicalReview
 * @property {string} clinicalSummary
 * @property {string} diagnosis
 * @property {string} followUpPlan
 * @property {number | null} urgencyLevel
 * @property {string} reviewerName
 * @property {string} reviewDate
 * @property {string} additionalNotes
 */

/**
 * @typedef {Object} AssessmentData
 * @property {PatientInformation} patientInformation
 * @property {BloodCountAnalysis} bloodCountAnalysis
 * @property {CoagulationStudies} coagulationStudies
 * @property {PeripheralBloodFilm} peripheralBloodFilm
 * @property {IronStudies} ironStudies
 * @property {HemoglobinopathyScreening} hemoglobinopathyScreening
 * @property {BoneMarrowAssessment} boneMarrowAssessment
 * @property {TransfusionHistory} transfusionHistory
 * @property {TreatmentMedications} treatmentMedications
 * @property {ClinicalReview} clinicalReview
 */

/**
 * @typedef {Object} FiredRule
 * @property {string} id
 * @property {string} category
 * @property {string} description
 * @property {string} concernLevel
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
 * @property {AbnormalityLevel} abnormalityLevel
 * @property {boolean} provisional - a core result is missing, so the level could be higher
 * @property {number | null} abnormalityScore - the worst result's deviation, 0 to 100
 * @property {string} worstResult - '' when none is outside its range
 * @property {number} answeredCount
 * @property {string[]} missingItems - core results not entered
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
    patientInformation: {
      patientName: '',
      dateOfBirth: '',
      medicalRecordNumber: '',
      referringPhysician: '',
      clinicalIndication: '',
      specimenDate: '',
      specimenType: ''
    },
    bloodCountAnalysis: {
      hemoglobin: null,
      hematocrit: null,
      redBloodCellCount: null,
      whiteBloodCellCount: null,
      plateletCount: null,
      meanCorpuscularVolume: null,
      meanCorpuscularHemoglobin: null,
      redCellDistributionWidth: null
    },
    coagulationStudies: {
      prothrombinTime: null,
      inr: null,
      activatedPartialThromboplastinTime: null,
      fibrinogen: null,
      dDimer: null,
      bleedingTime: null
    },
    peripheralBloodFilm: {
      redCellMorphology: '',
      whiteBloodCellDifferential: '',
      plateletMorphology: '',
      abnormalCellMorphology: '',
      filmQuality: null,
      filmComments: ''
    },
    ironStudies: {
      serumIron: null,
      totalIronBindingCapacity: null,
      transferrinSaturation: null,
      serumFerritin: null,
      reticulocyteCount: null
    },
    hemoglobinopathyScreening: {
      hemoglobinElectrophoresis: '',
      sickleCellScreen: '',
      thalassemiaScreen: '',
      hplcResults: '',
      geneticTestingNotes: ''
    },
    boneMarrowAssessment: {
      aspirateFindings: '',
      biopsyFindings: '',
      cellularity: null,
      cytogeneticsResults: '',
      flowCytometryResults: '',
      boneMarrowComments: ''
    },
    transfusionHistory: {
      previousTransfusions: '',
      transfusionReactions: '',
      bloodGroupType: '',
      antibodyScreen: '',
      crossmatchResults: ''
    },
    treatmentMedications: {
      currentMedications: '',
      chemotherapyRegimen: '',
      anticoagulantTherapy: '',
      ironTherapy: '',
      treatmentResponse: '',
      adverseEffects: ''
    },
    clinicalReview: {
      clinicalSummary: '',
      diagnosis: '',
      followUpPlan: '',
      urgencyLevel: null,
      reviewerName: '',
      reviewDate: '',
      additionalNotes: ''
    }
  };
}

/**
 * Friendly label for an abnormality level.
 * @param {AbnormalityLevel} level
 */
function abnormalityLevelLabel(level) {
  switch (level) {
    case 'critical': return 'Critical';
    case 'severeAbnormality': return 'Severe Abnormality';
    case 'moderateAbnormality': return 'Moderate Abnormality';
    case 'mildAbnormality': return 'Mild Abnormality';
    case 'normal': return 'Normal';
    case 'draft': return 'Incomplete';
    default: return 'Unknown';
  }
}

/**
 * CSS class hint for the abnormality-level badge.
 * @param {AbnormalityLevel} level
 */
function abnormalityLevelClass(level) {
  switch (level) {
    case 'critical': return 'level-critical';
    case 'severeAbnormality': return 'level-severe';
    case 'moderateAbnormality': return 'level-moderate';
    case 'mildAbnormality': return 'level-mild';
    case 'normal': return 'level-normal';
    case 'draft': return 'level-draft';
    default: return 'level-draft';
  }
}

/** The level to show, with "At least" while a core result is missing. */
function abnormalityResultLabel(level, provisional) {
  const label = abnormalityLevelLabel(level);
  return provisional ? `At least ${label}` : label;
}

export { emptyAssessment, abnormalityLevelLabel, abnormalityResultLabel, abnormalityLevelClass };
