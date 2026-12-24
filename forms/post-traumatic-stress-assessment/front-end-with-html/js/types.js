// Plain-JavaScript / JSDoc type definitions mirroring the SvelteKit
// `src/lib/engine/types.ts` data model for the Post-Traumatic Stress
// Assessment (PCL-5) form.
//
// Each PCL-5 item is rated 0 (Not at all) through 4 (Extremely), or `null`
// if not yet answered. Items are grouped into DSM-5 clusters B, C, D, E.

/**
 * @typedef {'male' | 'female' | 'other' | ''} Sex
 * @typedef {0 | 1 | 2 | 3 | 4 | null} PclItemScore
 * @typedef {'Below cut-off' | 'At or above cut-off' | ''} CutOffCategory
 */

/**
 * @typedef {Object} Demographics
 * @property {string} givenName
 * @property {string} familyName
 * @property {string} dateOfBirth
 * @property {Sex} sex
 */

/**
 * @typedef {Object} TraumaEvent
 * @property {string} eventDescription
 * @property {string} eventDate
 * @property {boolean} isOngoing
 */

/**
 * @typedef {Object} ClusterBIntrusion
 * @property {PclItemScore} item1RepeatedDisturbingMemories
 * @property {PclItemScore} item2RepeatedDisturbingDreams
 * @property {PclItemScore} item3FeelingReliving
 * @property {PclItemScore} item4FeelingUpsetByReminders
 * @property {PclItemScore} item5StrongPhysicalReactions
 */

/**
 * @typedef {Object} ClusterCAvoidance
 * @property {PclItemScore} item6AvoidingMemoriesThoughtsFeelings
 * @property {PclItemScore} item7AvoidingExternalReminders
 */

/**
 * @typedef {Object} ClusterDNegativeAlterations
 * @property {PclItemScore} item8TroubleRememberingImportantParts
 * @property {PclItemScore} item9StrongNegativeBeliefs
 * @property {PclItemScore} item10BlamingSelfOrOthers
 * @property {PclItemScore} item11StrongNegativeFeelings
 * @property {PclItemScore} item12LossOfInterest
 * @property {PclItemScore} item13FeelingDistantFromOthers
 * @property {PclItemScore} item14TroubleExperiencingPositiveFeelings
 */

/**
 * @typedef {Object} ClusterEArousalReactivity
 * @property {PclItemScore} item15IrritableOrAggressive
 * @property {PclItemScore} item16RecklessOrSelfDestructive
 * @property {PclItemScore} item17SuperAlertOrOnGuard
 * @property {PclItemScore} item18JumpyOrEasilyStartled
 * @property {PclItemScore} item19DifficultyConcentrating
 * @property {PclItemScore} item20TroubleSleeping
 */

/**
 * @typedef {Object} AssessmentData
 * @property {Demographics} demographics
 * @property {TraumaEvent} traumaEvent
 * @property {ClusterBIntrusion} clusterBIntrusion
 * @property {ClusterCAvoidance} clusterCAvoidance
 * @property {ClusterDNegativeAlterations} clusterDNegativeAlterations
 * @property {ClusterEArousalReactivity} clusterEArousalReactivity
 */

/**
 * @typedef {Object} ClusterScores
 * @property {number | null} b - null for a cluster with an unanswered item
 * @property {number | null} c
 * @property {number | null} d
 * @property {number | null} e
 */

/**
 * @typedef {Object} FiredRule
 * @property {string} id
 * @property {string} category
 * @property {string} description
 * @property {'low' | 'medium' | 'high' | 'critical'} severity
 */

/**
 * @typedef {Object} AdditionalFlag
 * @property {string} id
 * @property {string} category
 * @property {string} message
 * @property {'critical' | 'high' | 'medium' | 'low'} priority
 */

/**
 * @typedef {Object} GradingResult
 * @property {number | null} totalScore - 0-80, null until all 20 items are answered
 * @property {number} answeredTotal - sum of the items answered so far
 * @property {CutOffCategory} category
 * @property {boolean} provisional - cut-off already reached although items are unanswered
 * @property {boolean | null} probableDsm5Diagnosis - null while it depends on unanswered items
 * @property {ClusterScores} clusterScores
 * @property {FiredRule[]} firedRules
 * @property {AdditionalFlag[]} additionalFlags
 * @property {number} answeredCount
 * @property {string} timestamp
 */

/**
 * Build a fresh, fully-blank assessment.
 * Strings default to `''`; PCL item scores default to `null`.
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
    traumaEvent: {
      eventDescription: '',
      eventDate: '',
      isOngoing: false
    },
    clusterBIntrusion: {
      item1RepeatedDisturbingMemories: null,
      item2RepeatedDisturbingDreams: null,
      item3FeelingReliving: null,
      item4FeelingUpsetByReminders: null,
      item5StrongPhysicalReactions: null
    },
    clusterCAvoidance: {
      item6AvoidingMemoriesThoughtsFeelings: null,
      item7AvoidingExternalReminders: null
    },
    clusterDNegativeAlterations: {
      item8TroubleRememberingImportantParts: null,
      item9StrongNegativeBeliefs: null,
      item10BlamingSelfOrOthers: null,
      item11StrongNegativeFeelings: null,
      item12LossOfInterest: null,
      item13FeelingDistantFromOthers: null,
      item14TroubleExperiencingPositiveFeelings: null
    },
    clusterEArousalReactivity: {
      item15IrritableOrAggressive: null,
      item16RecklessOrSelfDestructive: null,
      item17SuperAlertOrOnGuard: null,
      item18JumpyOrEasilyStartled: null,
      item19DifficultyConcentrating: null,
      item20TroubleSleeping: null
    }
  };
}

/** PCL-5 0-4 response options (shared by all 20 items). */
const pclResponseOptions = [
  { value: 0, label: 'Not at all' },
  { value: 1, label: 'A little bit' },
  { value: 2, label: 'Moderately' },
  { value: 3, label: 'Quite a bit' },
  { value: 4, label: 'Extremely' }
];

/** Clinical interpretation of the cut-off result. */
function categoryDescription(category) {
  switch (category) {
    case 'Below cut-off':
      return 'Below the provisional PTSD cut-off of 33. This does not exclude PTSD.';
    case 'At or above cut-off':
      return 'Probable PTSD (33 or more is the provisional cut-off); diagnostic interview recommended.';
    default:
      return 'Not every PCL-5 item is answered, so the total cannot be compared with the cut-off.';
  }
}

/** The cut-off result as shown to the reader. */
function categoryText(category, provisional) {
  if (category === '') return 'Incomplete';
  return provisional ? `Provisional: ${category}` : category;
}

/** The total as shown to the reader. */
function scoreText(totalScore, answeredTotal, provisional) {
  if (totalScore !== null) return `${totalScore} / 80`;
  return provisional ? `At least ${answeredTotal} / 80` : 'No total';
}

/** A cluster sub-score as shown to the reader. */
function clusterText(score, max) {
  return score === null ? 'Incomplete' : `${score} / ${max}`;
}

/** The DSM-5 symptom pattern as shown to the reader. */
function dsm5Text(probableDsm5) {
  if (probableDsm5 === null) return 'DSM-5 symptom pattern: incomplete';
  return probableDsm5
    ? 'DSM-5 symptom pattern met — probable PTSD (provisional)'
    : 'DSM-5 symptom pattern not met';
}

export {
  emptyAssessment,
  pclResponseOptions,
  categoryDescription,
  categoryText,
  scoreText,
  clusterText,
  dsm5Text
};
