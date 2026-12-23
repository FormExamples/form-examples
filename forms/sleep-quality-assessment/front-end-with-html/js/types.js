// Plain-JavaScript / JSDoc type definitions mirroring the SvelteKit
// `src/lib/engine/types.ts` data model for the Sleep Quality Assessment.
//
// This file builds and exports the canonical empty AssessmentData shape
// used by the wizard, so that newly-added fields automatically default
// correctly when older saved state is rehydrated from localStorage.

/**
 * @typedef {'male' | 'female' | 'other' | ''} Sex
 * @typedef {'yes' | 'no' | ''} YesNo
 * @typedef {'excellent' | 'good' | 'fair' | 'poor' | ''} SleepEnvironment
 * @typedef {'not-during-past-month' | 'less-than-once-week' |
 *           'once-or-twice-week' | 'three-or-more-week' | ''} FrequencyOption
 * @typedef {FrequencyOption} MedicationFrequency
 * @typedef {'none' | 'light-1-2' | 'moderate-3-4' | 'vigorous-5-plus' | ''} ExerciseFrequency
 * @typedef {'none' | 'low-1-2' | 'moderate-3-4' | 'high-5-plus' | ''} CaffeineIntake
 * @typedef {'none' | 'occasional' | 'moderate' | 'heavy' | ''} AlcoholUse
 * @typedef {'none' | 'less-than-30-min' | '30-60-min' | 'more-than-60-min' | ''} ScreenTime
 */

/**
 * @typedef {Object} Demographics
 * @property {string} givenName
 * @property {string} familyName
 * @property {string} dateOfBirth
 * @property {Sex} sex
 *
 * @typedef {Object} SleepHabits
 * @property {string} usualBedtime
 * @property {string} usualWakeTime
 * @property {number | null} minutesToFallAsleep
 * @property {number | null} hoursOfSleep
 * @property {SleepEnvironment} sleepEnvironment
 * @property {'very-good'|'fairly-good'|'fairly-bad'|'very-bad'|''} overallSleepQuality
 *
 * @typedef {Object} SleepLatency
 * @property {FrequencyOption} timeToFallAsleep
 * @property {FrequencyOption} wakeUpDuringNight
 *
 * @typedef {Object} SleepDuration
 * @property {number | null} actualSleepHours
 * @property {YesNo} feelEnoughSleep
 *
 * @typedef {Object} SleepEfficiency
 * @property {string} bedtime
 * @property {string} wakeTime
 * @property {number | null} hoursInBed
 * @property {number | null} hoursAsleep
 *
 * @typedef {Object} SleepDisturbances
 * @property {FrequencyOption} wakeUpMiddleNight
 * @property {FrequencyOption} bathroomTrips
 * @property {FrequencyOption} breathingDifficulty
 * @property {FrequencyOption} coughingSnoring
 * @property {FrequencyOption} tooHot
 * @property {FrequencyOption} tooCold
 * @property {FrequencyOption} badDreams
 * @property {FrequencyOption} pain
 * @property {string} otherDisturbances
 * @property {FrequencyOption} otherDisturbancesFrequency
 *
 * @typedef {Object} DaytimeDysfunction
 * @property {FrequencyOption} troubleStayingAwake
 * @property {'no-problem'|'slight-problem'|'somewhat-problem'|'big-problem'|''} enthusiasmProblem
 * @property {YesNo} drivingDrowsiness
 *
 * @typedef {Object} SleepMedicationUse
 * @property {YesNo} prescriptionSleepMeds
 * @property {YesNo} otcSleepAids
 * @property {MedicationFrequency} frequency
 *
 * @typedef {Object} MedicalLifestyle
 * @property {CaffeineIntake} caffeineIntake
 * @property {AlcoholUse} alcoholUse
 * @property {ExerciseFrequency} exerciseFrequency
 * @property {ScreenTime} screenTimeBeforeBed
 * @property {YesNo} shiftWork
 * @property {string} medicalConditions
 * @property {string} currentMedications
 *
 * @typedef {Object} AssessmentData
 * @property {Demographics} demographics
 * @property {SleepHabits} sleepHabits
 * @property {SleepLatency} sleepLatency
 * @property {SleepDuration} sleepDuration
 * @property {SleepEfficiency} sleepEfficiency
 * @property {SleepDisturbances} sleepDisturbances
 * @property {DaytimeDysfunction} daytimeDysfunction
 * @property {SleepMedicationUse} sleepMedicationUse
 * @property {MedicalLifestyle} medicalLifestyle
 */

/**
 * @typedef {Object} FiredRule
 * @property {string} id
 * @property {string} component
 * @property {string} description
 * @property {number} score
 *
 * @typedef {Object} AdditionalFlag
 * @property {string} id
 * @property {string} category
 * @property {string} message
 * @property {'high' | 'medium' | 'low'} priority
 *
 * @typedef {Object} GradingResult
 * @property {number} psqiScore
 * @property {string} psqiCategoryLabel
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
      sex: ''
    },
    sleepHabits: {
      usualBedtime: '',
      usualWakeTime: '',
      minutesToFallAsleep: null,
      hoursOfSleep: null,
      sleepEnvironment: '',
      overallSleepQuality: ''
    },
    sleepLatency: {
      timeToFallAsleep: '',
      wakeUpDuringNight: ''
    },
    sleepDuration: {
      actualSleepHours: null,
      feelEnoughSleep: ''
    },
    sleepEfficiency: {
      bedtime: '',
      wakeTime: '',
      hoursInBed: null,
      hoursAsleep: null
    },
    sleepDisturbances: {
      wakeUpMiddleNight: '',
      bathroomTrips: '',
      breathingDifficulty: '',
      coughingSnoring: '',
      tooHot: '',
      tooCold: '',
      badDreams: '',
      pain: '',
      otherDisturbances: '',
      otherDisturbancesFrequency: ''
    },
    daytimeDysfunction: {
      troubleStayingAwake: '',
      enthusiasmProblem: '',
      drivingDrowsiness: ''
    },
    sleepMedicationUse: {
      prescriptionSleepMeds: '',
      otcSleepAids: '',
      frequency: ''
    },
    medicalLifestyle: {
      caffeineIntake: '',
      alcoholUse: '',
      exerciseFrequency: '',
      screenTimeBeforeBed: '',
      shiftWork: '',
      medicalConditions: '',
      currentMedications: ''
    }
  };
}

/**
 * PSQI category: 0-5 is a good sleeper, more than 5 a poor sleeper.
 * The published method grades no further than that (Buysse 1989).
 * @param {number} score
 * @returns {string}
 */
function psqiCategory(score) {
  return score <= 5 ? 'Good sleep quality' : 'Poor sleep quality';
}

/** Category text to show, which says when answers are missing. */
function psqiCategoryText(label, provisional) {
  if (label === '') return 'Incomplete';
  return provisional ? `Provisional: ${label}` : label;
}

/** Score text to show: "8 / 21", "At least 8 / 21" or "No total". */
function psqiScoreText(score, answeredPoints) {
  if (score !== null) return `${score} / 21`;
  return answeredPoints > 0 ? `At least ${answeredPoints} / 21` : 'No total';
}

/**
 * CSS class hint for the PSQI score badge. No colour without a category.
 * @param {string} label
 */
function psqiCategoryClass(label) {
  if (label === 'Good sleep quality') return 'psqi-good';
  if (label === 'Poor sleep quality') return 'psqi-poor';
  return '';
}

/**
 * Sleep efficiency percentage = (hoursAsleep / hoursInBed) * 100.
 * @param {number | null} hoursAsleep
 * @param {number | null} hoursInBed
 * @returns {number | null}
 */
function sleepEfficiencyCalc(hoursAsleep, hoursInBed) {
  if (hoursAsleep === null || hoursAsleep === undefined) return null;
  if (hoursInBed === null || hoursInBed === undefined) return null;
  if (hoursInBed <= 0) return null;
  return (hoursAsleep / hoursInBed) * 100;
}

export {
  emptyAssessment,
  psqiCategory,
  psqiCategoryClass,
  psqiCategoryText,
  psqiScoreText,
  sleepEfficiencyCalc
};
