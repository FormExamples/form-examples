// Plain-JavaScript / JSDoc type definitions mirroring the SvelteKit
// `src/lib/engine/types.ts` data model for the Respirology Assessment form.
//
// This file builds and exports the canonical empty AssessmentData shape used
// by the wizard, so that newly-added fields automatically default correctly
// when older saved state is rehydrated from localStorage.

/**
 * @typedef {'male' | 'female' | 'other' | ''} Sex
 * @typedef {'yes' | 'no' | ''} YesNo
 * @typedef {'mild' | 'moderate' | 'severe' | ''} Severity
 * @typedef {'current' | 'ex' | 'never' | ''} SmokingStatus
 * @typedef {'mild' | 'moderate' | 'anaphylaxis' | ''} AllergySeverity
 * @typedef {'clear' | 'white' | 'yellow' | 'green' | 'brown' | 'blood-streaked' | ''} SputumColour
 * @typedef {'productive' | 'dry' | ''} CoughCharacter
 * @typedef {'nasal-cannula' | 'venturi' | 'non-rebreather' | 'cpap' | 'bipap' | ''} OxygenDelivery
 */

/**
 * @typedef {Object} Demographics
 * @property {string} givenName
 * @property {string} familyName
 * @property {string} dateOfBirth
 * @property {Sex} sex
 * @property {number | null} weight
 * @property {number | null} height
 * @property {number | null} bmi
 */

/**
 * @typedef {Object} ChiefComplaint
 * @property {string} primarySymptom
 * @property {string} onsetDate
 * @property {string} duration
 * @property {number | null} severityRating
 */

/**
 * @typedef {Object} DyspnoeaAssessment
 * @property {'1' | '2' | '3' | '4' | '5' | ''} mrcGrade
 * @property {string} triggers
 * @property {number | null} exerciseToleranceMetres
 * @property {YesNo} orthopnoea
 * @property {number | null} orthopnoeaPillows
 * @property {YesNo} pnd
 */

/**
 * @typedef {Object} CoughAssessment
 * @property {string} duration
 * @property {CoughCharacter} character
 * @property {'none' | 'small' | 'moderate' | 'large' | ''} sputumVolume
 * @property {SputumColour} sputumColour
 * @property {YesNo} haemoptysis
 * @property {string} haemoptysisDetails
 */

/**
 * @typedef {Object} RespiratoryHistory
 * @property {YesNo} asthma
 * @property {YesNo} copd
 * @property {Severity} copdSeverity
 * @property {YesNo} bronchiectasis
 * @property {YesNo} interstitialLungDisease
 * @property {string} ildType
 * @property {YesNo} tuberculosis
 * @property {YesNo} tbTreatmentComplete
 * @property {YesNo} pneumonia
 * @property {YesNo} pneumoniaRecurrent
 * @property {YesNo} pulmonaryEmbolism
 * @property {string} peDate
 */

/**
 * @typedef {Object} PulmonaryFunction
 * @property {number | null} fev1
 * @property {number | null} fvc
 * @property {number | null} fev1FvcRatio
 * @property {number | null} dlco
 * @property {number | null} tlc
 * @property {number | null} oxygenSaturation
 */

/**
 * @typedef {Object} Medication
 * @property {string} name
 * @property {string} dose
 * @property {string} frequency
 */

/**
 * @typedef {Object} CurrentMedications
 * @property {Medication[]} inhalers
 * @property {Medication[]} nebulizers
 * @property {YesNo} oxygenTherapy
 * @property {OxygenDelivery} oxygenDelivery
 * @property {number | null} oxygenFlowRate
 * @property {YesNo} oralSteroids
 * @property {string} oralSteroidDetails
 * @property {YesNo} antibiotics
 * @property {string} antibioticDetails
 */

/**
 * @typedef {Object} Allergy
 * @property {string} allergen
 * @property {string} reaction
 * @property {AllergySeverity} severity
 */

/**
 * @typedef {Object} Allergies
 * @property {Allergy[]} drugAllergies
 * @property {string[]} environmentalAllergens
 */

/**
 * @typedef {Object} SmokingExposures
 * @property {SmokingStatus} smokingStatus
 * @property {number | null} packYears
 * @property {YesNo} vaping
 * @property {string} vapingDetails
 * @property {YesNo} occupationalExposure
 * @property {string} occupationalDetails
 * @property {YesNo} asbestosExposure
 * @property {string} asbestosDetails
 * @property {YesNo} pets
 * @property {string} petDetails
 */

/**
 * @typedef {Object} SleepFunctional
 * @property {'good' | 'fair' | 'poor' | ''} sleepQuality
 * @property {YesNo} osaScreenSnoring
 * @property {YesNo} osaScreenTired
 * @property {YesNo} osaScreenObservedApnoea
 * @property {YesNo} osaScreenHypertension
 * @property {YesNo} osaScreenBMIOver35
 * @property {YesNo} osaScreenAge50Plus
 * @property {YesNo} osaScreenNeckOver40cm
 * @property {YesNo} osaScreenMale
 * @property {number | null} stopBangScore - out of 8; null while an item is unanswered
 * @property {YesNo} daytimeSomnolence
 * @property {number | null} epworthScore
 * @property {'independent' | 'limited' | 'dependent' | ''} functionalStatus
 */

/**
 * @typedef {Object} AssessmentData
 * @property {Demographics} demographics
 * @property {ChiefComplaint} chiefComplaint
 * @property {DyspnoeaAssessment} dyspnoeaAssessment
 * @property {CoughAssessment} coughAssessment
 * @property {RespiratoryHistory} respiratoryHistory
 * @property {PulmonaryFunction} pulmonaryFunction
 * @property {CurrentMedications} currentMedications
 * @property {Allergies} allergies
 * @property {SmokingExposures} smokingExposures
 * @property {SleepFunctional} sleepFunctional
 */

/**
 * @typedef {1 | 2 | 3 | 4 | 5} MRCGrade
 *
 * @typedef {Object} FiredRule
 * @property {string} id
 * @property {string} system
 * @property {string} description
 * @property {MRCGrade} grade
 *
 * @typedef {Object} AdditionalFlag
 * @property {string} id
 * @property {string} category
 * @property {string} message
 * @property {'high' | 'medium' | 'low'} priority
 *
 * @typedef {Object} GradingResult
 * @property {MRCGrade | null} mrcGrade - null, shown as "Incomplete", when not recorded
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
      weight: null,
      height: null,
      bmi: null
    },
    chiefComplaint: {
      primarySymptom: '',
      onsetDate: '',
      duration: '',
      severityRating: null
    },
    dyspnoeaAssessment: {
      mrcGrade: '',
      triggers: '',
      exerciseToleranceMetres: null,
      orthopnoea: '',
      orthopnoeaPillows: null,
      pnd: ''
    },
    coughAssessment: {
      duration: '',
      character: '',
      sputumVolume: '',
      sputumColour: '',
      haemoptysis: '',
      haemoptysisDetails: ''
    },
    respiratoryHistory: {
      asthma: '',
      copd: '',
      copdSeverity: '',
      bronchiectasis: '',
      interstitialLungDisease: '',
      ildType: '',
      tuberculosis: '',
      tbTreatmentComplete: '',
      pneumonia: '',
      pneumoniaRecurrent: '',
      pulmonaryEmbolism: '',
      peDate: ''
    },
    pulmonaryFunction: {
      fev1: null,
      fvc: null,
      fev1FvcRatio: null,
      dlco: null,
      tlc: null,
      oxygenSaturation: null
    },
    currentMedications: {
      inhalers: [],
      nebulizers: [],
      oxygenTherapy: '',
      oxygenDelivery: '',
      oxygenFlowRate: null,
      oralSteroids: '',
      oralSteroidDetails: '',
      antibiotics: '',
      antibioticDetails: ''
    },
    allergies: {
      drugAllergies: [],
      environmentalAllergens: []
    },
    smokingExposures: {
      smokingStatus: '',
      packYears: null,
      vaping: '',
      vapingDetails: '',
      occupationalExposure: '',
      occupationalDetails: '',
      asbestosExposure: '',
      asbestosDetails: '',
      pets: '',
      petDetails: ''
    },
    sleepFunctional: {
      sleepQuality: '',
      osaScreenSnoring: '',
      osaScreenTired: '',
      osaScreenObservedApnoea: '',
      osaScreenHypertension: '',
      osaScreenBMIOver35: '',
      osaScreenAge50Plus: '',
      osaScreenNeckOver40cm: '',
      osaScreenMale: '',
      stopBangScore: null,
      daytimeSomnolence: '',
      epworthScore: null,
      functionalStatus: ''
    }
  };
}

/** Calculate BMI from weight (kg) and height (cm). Returns null if invalid. */
function calculateBMI(weightKg, heightCm) {
  if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) return null;
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

/** Get BMI category label. */
function bmiCategory(bmi) {
  if (bmi === null || bmi === undefined) return '';
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  if (bmi < 35) return 'Obese Class I';
  if (bmi < 40) return 'Obese Class II';
  return 'Obese Class III (Morbid)';
}

/** The published MRC Dyspnoea Scale statements (Fletcher et al., 1959). */
const MRC_STATEMENTS = {
  1: 'Not troubled by breathlessness except on strenuous exercise',
  2: 'Short of breath when hurrying on the level or walking up a slight hill',
  3: 'Walks slower than people of the same age on the level because of breathlessness, or has to stop for breath when walking at own pace',
  4: 'Stops for breath after walking about 100 m or after a few minutes on the level',
  5: 'Too breathless to leave the house, or breathless when dressing or undressing'
};

/** The grade to show; "Incomplete" when it is not recorded. */
function mrcGradeName(grade) {
  return grade === null ? 'Incomplete' : `MRC ${grade}`;
}

/** The published statement for a grade. */
function mrcGradeLabel(grade) {
  return grade === null ? 'The MRC dyspnoea grade is not recorded' : MRC_STATEMENTS[grade];
}

/** CSS class suffix for an MRC grade badge. */
function mrcGradeClass(grade) {
  return grade === null ? 'grade-none' : `grade-${grade}`;
}

/** The eight STOP-Bang items, in the published order. Each "yes" scores 1. */
const STOP_BANG_ITEMS = [
  { key: 'osaScreenSnoring', name: 'snoring', question: 'Do you SNORE loudly?' },
  {
    key: 'osaScreenTired',
    name: 'tiredness',
    question: 'Do you feel TIRED or sleepy during the day?'
  },
  {
    key: 'osaScreenObservedApnoea',
    name: 'observed apnoea',
    question: 'Has anyone OBSERVED you stop breathing during sleep?'
  },
  {
    key: 'osaScreenHypertension',
    name: 'high blood pressure',
    question: 'Do you have, or are you being treated for, high blood PRESSURE?'
  },
  { key: 'osaScreenBMIOver35', name: 'BMI', question: 'Is your BMI over 35?' },
  { key: 'osaScreenAge50Plus', name: 'age', question: 'Are you older than 50?' },
  {
    key: 'osaScreenNeckOver40cm',
    name: 'neck size',
    question: 'Is your neck circumference over 40 cm?'
  },
  { key: 'osaScreenMale', name: 'sex', question: 'Are you male?' }
];

/** STOP-Bang (Chung et al., 2008): 0-2 low, 3-4 intermediate, 5-8 high risk of OSA. */
function stopBang(answers) {
  const yesCount = STOP_BANG_ITEMS.filter((item) => answers[item.key] === 'yes').length;
  const missing = STOP_BANG_ITEMS.filter(
    (item) => answers[item.key] !== 'yes' && answers[item.key] !== 'no'
  ).map((item) => item.name);
  const complete = missing.length === 0;

  let band;
  if (yesCount >= 5) band = 'high';
  else if (yesCount >= 3) band = 'intermediate';
  else band = complete ? 'low' : '';
  const provisional = !complete && band === 'intermediate';

  const count = complete ? `${yesCount}/8` : `at least ${yesCount}/8`;
  let label;
  if (missing.length === STOP_BANG_ITEMS.length) label = 'Not answered';
  else if (band === '') label = `Incomplete (${missing.length} of 8 items not answered)`;
  else label = `${count} (${provisional ? 'at least ' : ''}${band} risk of OSA)`;

  return { score: complete ? yesCount : null, yesCount, missing, band, provisional, label };
}

export { emptyAssessment, calculateBMI, bmiCategory, STOP_BANG_ITEMS, stopBang, MRC_STATEMENTS, mrcGradeName, mrcGradeLabel, mrcGradeClass };
