// Plain-JavaScript / JSDoc type definitions mirroring the SvelteKit
// `src/lib/engine/types.ts` data model for the Attention Deficit Assessment.
//
// This file builds and exports the canonical empty AssessmentData shape used
// by the wizard, so newly-added fields automatically default correctly when
// older saved state is rehydrated from localStorage.

/**
 * @typedef {'male' | 'female' | 'other' | ''} Sex
 * @typedef {'yes' | 'no' | ''} YesNo
 * @typedef {'mild' | 'moderate' | 'anaphylaxis' | ''} AllergySeverity
 * @typedef {0 | 1 | 2 | 3 | 4 | null} ASRSScore
 * @typedef {'highly-consistent' | 'unlikely' | ''} ADHDClassification
 */

/**
 * Build a fresh, fully-blank assessment.
 * Strings default to `''`; numeric ASRS scores default to `null`; lists default to `[]`.
 */
function emptyAssessment() {
  return {
    demographics: {
      givenName: '',
      familyName: '',
      dateOfBirth: '',
      sex: '',
      occupation: '',
      educationLevel: ''
    },
    asrsPartA: {
      focusDifficulty: null,
      organizationDifficulty: null,
      rememberingDifficulty: null,
      avoidingTasks: null,
      fidgeting: null,
      overlyActive: null
    },
    asrsPartB: {
      carelessMistakes: null,
      attentionDifficulty: null,
      concentrationDifficulty: null,
      misplacingThings: null,
      distractedByNoise: null,
      leavingSeat: null,
      restlessness: null,
      difficultyRelaxing: null,
      talkingTooMuch: null,
      finishingSentences: null,
      difficultyWaiting: null,
      interruptingOthers: null
    },
    childhoodHistory: {
      childhoodSymptoms: '',
      childhoodSymptomsDetails: '',
      schoolPerformance: '',
      behaviouralReports: '',
      behaviouralReportsDetails: '',
      onsetBeforeAge12: ''
    },
    functionalImpact: {
      workAcademicImpact: '',
      relationshipImpact: '',
      dailyLivingImpact: '',
      financialManagementImpact: '',
      timeManagementImpact: ''
    },
    comorbidConditions: {
      anxiety: '',
      anxietyDetails: '',
      depression: '',
      depressionDetails: '',
      substanceUse: '',
      substanceUseDetails: '',
      sleepDisorders: '',
      sleepDisordersDetails: '',
      learningDisabilities: '',
      learningDisabilitiesDetails: '',
      autismSpectrum: '',
      autismSpectrumDetails: ''
    },
    medications: [],
    allergies: [],
    medicalHistory: {
      cardiovascularIssues: '',
      cardiovascularDetails: '',
      seizureHistory: '',
      seizureDetails: '',
      ticDisorder: '',
      ticDetails: '',
      thyroidDisease: '',
      thyroidDetails: '',
      headInjuries: '',
      headInjuryDetails: ''
    },
    socialSupport: {
      familyHistoryADHD: '',
      familyHistoryDetails: '',
      supportSystems: '',
      copingStrategies: '',
      previousAssessments: '',
      previousAssessmentDetails: '',
      previousDiagnosis: '',
      previousDiagnosisDetails: ''
    }
  };
}

// ─── Pure helpers (mirror src/lib/engine/utils.ts) ───────────────

/** Sum an array of ASRS scores, treating null as 0. */
function sumScores(scores) {
  let total = 0;
  for (const s of scores) total += (s == null ? 0 : Number(s));
  return total;
}

/**
 * Count Part A items in the "shaded" (clinically significant) range:
 *  - Items 1-3: score >= 2 is shaded
 *  - Items 4-6: score >= 3 is shaded
 */
function countPartAShadedItems(focus, org, remember, avoid, fidget, motor) {
  let count = 0;
  if ((focus ?? 0) >= 2) count++;
  if ((org ?? 0) >= 2) count++;
  if ((remember ?? 0) >= 2) count++;
  if ((avoid ?? 0) >= 3) count++;
  if ((fidget ?? 0) >= 3) count++;
  if ((motor ?? 0) >= 3) count++;
  return count;
}

/** Sum of the answers, or null while any is missing: a part total would read as final. */
function completeSum(scores) {
  return scores.some((score) => score === null || score === undefined) ? null : sumScores(scores);
}

/** How many ASRS questions have no answer. */
function countUnansweredAsrs(data) {
  return [...Object.values(data.asrsPartA), ...Object.values(data.asrsPartB)].filter(
    (score) => score === null || score === undefined
  ).length;
}

/**
 * Screening result from Part A alone, the only part with a published
 * threshold. A negative result waits for all six answers; four shaded answers
 * settle a positive one.
 */
function classifyPartA(shadedCount, partAComplete) {
  if (shadedCount >= 4) return 'highly-consistent';
  return partAComplete ? 'unlikely' : '';
}

/** Friendly frequency label for an ASRS response. */
function asrsFrequencyLabel(score) {
  switch (score) {
    case 0: return 'Never';
    case 1: return 'Rarely';
    case 2: return 'Sometimes';
    case 3: return 'Often';
    case 4: return 'Very Often';
    default: return 'Not answered';
  }
}

/** Friendly label for the screening result. */
function asrsClassificationLabel(classification, provisional = false) {
  switch (classification) {
    case 'unlikely': return 'Screen negative';
    case 'highly-consistent':
      return provisional
        ? 'Provisional: symptoms highly consistent with adult ADHD'
        : 'Symptoms highly consistent with adult ADHD';
    default: return 'Incomplete';
  }
}

/** A score out of its maximum, or that there is none yet. */
function asrsScoreText(score, max) {
  return score === null ? 'Incomplete' : `${score} / ${max}`;
}

/** CSS-class hint for the classification badge. */
function asrsClassificationClass(classification) {
  switch (classification) {
    case 'unlikely': return 'control-well';
    case 'highly-consistent': return 'control-very-poor';
    default: return '';
  }
}

export {
  emptyAssessment,
  sumScores,
  completeSum,
  countUnansweredAsrs,
  countPartAShadedItems,
  classifyPartA,
  asrsFrequencyLabel,
  asrsClassificationLabel,
  asrsClassificationClass,
  asrsScoreText
};
