// Plain-JavaScript / JSDoc type definitions mirroring the SvelteKit
// `src/lib/engine/types.ts` data model for the Audiology Assessment form.
//
// This file builds and exports the canonical empty AssessmentData shape used
// by the wizard, so that newly-added fields automatically default correctly
// when older saved state is rehydrated from localStorage.

/**
 * Build a fresh, fully-blank assessment.
 * Strings default to `''`; numeric fields default to `null`.
 * @returns {object}
 */
function emptyAssessment() {
  return {
    demographics: {
      givenName: '',
      familyName: '',
      dateOfBirth: '',
      sex: ''
    },
    chiefComplaint: {
      primaryConcern: '',
      affectedEar: '',
      onset: '',
      duration: '',
      progression: ''
    },
    hearingHistory: {
      noiseExposure: '',
      occupationalNoise: '',
      occupationalNoiseDetails: '',
      recreationalNoise: '',
      recreationalNoiseDetails: '',
      previousHearingTests: '',
      previousTestDetails: '',
      hearingAidUse: '',
      hearingAidDetails: ''
    },
    audiometricResults: {
      pureToneAverageRight: null,
      pureToneAverageLeft: null,
      airConductionRight: '',
      airConductionLeft: '',
      boneConductionRight: '',
      boneConductionLeft: '',
      airBoneGapRight: null,
      airBoneGapLeft: null,
      speechRecognitionThresholdRight: null,
      speechRecognitionThresholdLeft: null,
      wordRecognitionScoreRight: null,
      wordRecognitionScoreLeft: null,
      hearingLossType: ''
    },
    tinnitusAssessment: {
      presence: '',
      affectedEar: '',
      character: '',
      severity: '',
      duration: '',
      impactOnDailyLife: '',
      tinnitusHandicapInventoryScore: null
    },
    vestibularSymptoms: {
      vertigo: '',
      vertigoDetails: '',
      dizziness: '',
      balanceProblems: '',
      dixHallpike: '',
      nystagmus: '',
      fallsHistory: '',
      fallsFrequency: ''
    },
    otoscopicFindings: {
      earCanalRight: '',
      earCanalLeft: '',
      tympanicMembraneRight: '',
      tympanicMembraneLeft: '',
      middleEarRight: '',
      middleEarLeft: '',
      earWaxRight: '',
      earWaxLeft: '',
      dischargeRight: '',
      dischargeLeft: '',
      previousSurgery: '',
      previousSurgeryDetails: ''
    },
    medicalHistory: {
      ototoxicMedications: '',
      ototoxicMedicationDetails: '',
      autoimmune: '',
      autoimmuneDetails: '',
      menieres: '',
      otosclerosis: '',
      acousticNeuroma: '',
      infections: '',
      infectionDetails: ''
    },
    functionalCommunication: {
      communicationDifficulties: '',
      communicationDetails: '',
      hearingAidCandidacy: '',
      assistiveDeviceNeeds: '',
      assistiveDeviceDetails: '',
      workImpact: '',
      socialImpact: '',
      hhieScore: null
    }
  };
}

// ──────────────────────────────────────────────────
// Hearing-grade utilities (mirrors engine/utils.ts)
// ──────────────────────────────────────────────────

/**
 * Severity order. '' (not measured) ranks above normal and below every loss: an
 * unmeasured ear keeps a result from being normal, and never hides a loss.
 */
const GRADE_ORDER = {
  normal: 0,
  '': 1,
  mild: 2,
  moderate: 3,
  severe: 4,
  profound: 5
};

/** Classify dB HL value into WHO hearing loss grade; '' when not measured. */
function classifyDbHL(dbHL) {
  if (dbHL === null || dbHL === undefined) return '';
  if (dbHL <= 25) return 'normal';
  if (dbHL <= 40) return 'mild';
  if (dbHL <= 60) return 'moderate';
  if (dbHL <= 80) return 'severe';
  return 'profound';
}

/** Get the worse (higher severity) of two hearing grades. */
function worseGrade(a, b) {
  return GRADE_ORDER[a] >= GRADE_ORDER[b] ? a : b;
}

/** Hearing grade label for display. */
function hearingGradeLabel(grade) {
  switch (grade) {
    case 'normal':   return 'Normal Hearing (\u226425 dB HL)';
    case 'mild':     return 'Mild Hearing Loss (26-40 dB HL)';
    case 'moderate': return 'Moderate Hearing Loss (41-60 dB HL)';
    case 'severe':   return 'Severe Hearing Loss (61-80 dB HL)';
    case 'profound': return 'Profound Hearing Loss (>80 dB HL)';
    default: return 'Incomplete';
  }
}

/** Hearing grade as shown, marked "At least" while an unmeasured ear could make it worse. */
function hearingGradeDisplay(result) {
  return (result.provisional ? 'At least: ' : '') + hearingGradeLabel(result.hearingGrade);
}

/** CSS class for a hearing grade badge. */
function hearingGradeClass(grade) {
  return 'grade-' + (grade || 'incomplete');
}

export { emptyAssessment, classifyDbHL, worseGrade, hearingGradeLabel, hearingGradeDisplay, hearingGradeClass, GRADE_ORDER };
