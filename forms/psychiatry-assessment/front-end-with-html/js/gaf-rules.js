// Findings to weigh when the clinician rates the GAF (Global Assessment of
// Functioning).
//
// Each rule returns true if the finding is present. The findings carry no
// points: the GAF is a clinician's judgement and has no additive formula.
//
// Mirrors the SvelteKit reference engine (`src/lib/engine/gaf-rules.ts`).

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 *
 * @typedef {Object} GAFRule
 * @property {string} id
 * @property {string} domain
 * @property {string} description
 * @property {(d: AssessmentData) => boolean} evaluate
 */

/** @type {GAFRule[]} */
const gafRules = [
  // Presenting Complaint
  {
    id: 'PC-001',
    domain: 'Presenting Complaint',
    description: 'Mild severity presenting complaint',
    evaluate: (d) => d.presentingComplaint.severity === 'mild'
  },
  {
    id: 'PC-002',
    domain: 'Presenting Complaint',
    description: 'Moderate severity presenting complaint',
    evaluate: (d) => d.presentingComplaint.severity === 'moderate'
  },
  {
    id: 'PC-003',
    domain: 'Presenting Complaint',
    description: 'Severe presenting complaint',
    evaluate: (d) => d.presentingComplaint.severity === 'severe'
  },

  // Psychiatric History
  {
    id: 'PH-001',
    domain: 'Psychiatric History',
    description: 'Previous psychiatric hospitalizations',
    evaluate: (d) => d.psychiatricHistory.previousHospitalizations === 'yes'
  },
  {
    id: 'PH-002',
    domain: 'Psychiatric History',
    description: 'Previous suicide attempts',
    evaluate: (d) => d.psychiatricHistory.previousSuicideAttempts === 'yes'
  },
  {
    id: 'PH-003',
    domain: 'Psychiatric History',
    description: 'History of self-harm',
    evaluate: (d) => d.psychiatricHistory.selfHarmHistory === 'yes'
  },

  // Mental Status Exam
  {
    id: 'MSE-001',
    domain: 'Mental Status Exam',
    description: 'Depressed mood',
    evaluate: (d) => d.mentalStatusExam.mood === 'depressed'
  },
  {
    id: 'MSE-002',
    domain: 'Mental Status Exam',
    description: 'Flat affect',
    evaluate: (d) => d.mentalStatusExam.affect === 'flat'
  },
  {
    id: 'MSE-003',
    domain: 'Mental Status Exam',
    description: 'Blunted affect',
    evaluate: (d) => d.mentalStatusExam.affect === 'blunted'
  },
  {
    id: 'MSE-004',
    domain: 'Mental Status Exam',
    description: 'Labile affect',
    evaluate: (d) => d.mentalStatusExam.affect === 'labile'
  },
  {
    id: 'MSE-005',
    domain: 'Mental Status Exam',
    description: 'Disordered thought process (loosening/flight-of-ideas/thought-blocking)',
    evaluate: (d) =>
      d.mentalStatusExam.thoughtProcess === 'loosening' ||
      d.mentalStatusExam.thoughtProcess === 'flight-of-ideas' ||
      d.mentalStatusExam.thoughtProcess === 'thought-blocking'
  },
  {
    id: 'MSE-006',
    domain: 'Mental Status Exam',
    description: 'Perceptual disturbances present',
    evaluate: (d) => d.mentalStatusExam.perceptualDisturbances === 'yes'
  },
  {
    id: 'MSE-007',
    domain: 'Mental Status Exam',
    description: 'Cognitive impairment',
    evaluate: (d) => d.mentalStatusExam.cognitionIntact === 'no'
  },
  {
    id: 'MSE-008',
    domain: 'Mental Status Exam',
    description: 'No insight',
    evaluate: (d) => d.mentalStatusExam.insight === 'none'
  },
  {
    id: 'MSE-009',
    domain: 'Mental Status Exam',
    description: 'Partial insight',
    evaluate: (d) => d.mentalStatusExam.insight === 'partial'
  },
  {
    id: 'MSE-010',
    domain: 'Mental Status Exam',
    description: 'Poor judgement',
    evaluate: (d) => d.mentalStatusExam.judgement === 'poor'
  },

  // Risk Assessment
  {
    id: 'RA-001',
    domain: 'Risk Assessment',
    description: 'Active suicidal ideation',
    evaluate: (d) => d.riskAssessment.suicidalIdeation === 'yes'
  },
  {
    id: 'RA-002',
    domain: 'Risk Assessment',
    description: 'Suicidal plan present',
    evaluate: (d) => d.riskAssessment.suicidalPlan === 'yes'
  },
  {
    id: 'RA-003',
    domain: 'Risk Assessment',
    description: 'Suicidal intent present',
    evaluate: (d) => d.riskAssessment.suicidalIntent === 'yes'
  },
  {
    id: 'RA-004',
    domain: 'Risk Assessment',
    description: 'Access to means of self-harm',
    evaluate: (d) => d.riskAssessment.suicidalMeans === 'yes'
  },
  {
    id: 'RA-005',
    domain: 'Risk Assessment',
    description: 'Current self-harm',
    evaluate: (d) => d.riskAssessment.selfHarmCurrent === 'yes'
  },
  {
    id: 'RA-006',
    domain: 'Risk Assessment',
    description: 'High violence risk',
    evaluate: (d) =>
      d.riskAssessment.violenceRisk === 'high' ||
      d.riskAssessment.violenceRisk === 'imminent'
  },
  {
    id: 'RA-007',
    domain: 'Risk Assessment',
    description: 'Moderate violence risk',
    evaluate: (d) => d.riskAssessment.violenceRisk === 'moderate'
  },

  // Mood & Anxiety
  {
    id: 'MA-001',
    domain: 'Mood & Anxiety',
    description: 'PHQ-9 score 10-14 (moderate depression)',
    evaluate: (d) =>
      d.moodAndAnxiety.phq9Score !== null &&
      d.moodAndAnxiety.phq9Score >= 10 &&
      d.moodAndAnxiety.phq9Score < 15
  },
  {
    id: 'MA-002',
    domain: 'Mood & Anxiety',
    description: 'PHQ-9 score 15-19 (moderately severe depression)',
    evaluate: (d) =>
      d.moodAndAnxiety.phq9Score !== null &&
      d.moodAndAnxiety.phq9Score >= 15 &&
      d.moodAndAnxiety.phq9Score < 20
  },
  {
    id: 'MA-003',
    domain: 'Mood & Anxiety',
    description: 'PHQ-9 score 20-27 (severe depression)',
    evaluate: (d) =>
      d.moodAndAnxiety.phq9Score !== null &&
      d.moodAndAnxiety.phq9Score >= 20
  },
  {
    id: 'MA-004',
    domain: 'Mood & Anxiety',
    description: 'GAD-7 score 10-14 (moderate anxiety)',
    evaluate: (d) =>
      d.moodAndAnxiety.gad7Score !== null &&
      d.moodAndAnxiety.gad7Score >= 10 &&
      d.moodAndAnxiety.gad7Score < 15
  },
  {
    id: 'MA-005',
    domain: 'Mood & Anxiety',
    description: 'GAD-7 score 15-21 (severe anxiety)',
    evaluate: (d) =>
      d.moodAndAnxiety.gad7Score !== null &&
      d.moodAndAnxiety.gad7Score >= 15
  },
  {
    id: 'MA-006',
    domain: 'Mood & Anxiety',
    description: 'Mania screen positive',
    evaluate: (d) => d.moodAndAnxiety.maniaScreen === 'yes'
  },
  {
    id: 'MA-007',
    domain: 'Mood & Anxiety',
    description: 'Psychotic symptoms present',
    evaluate: (d) => d.moodAndAnxiety.psychoticSymptoms === 'yes'
  },

  // Substance Use
  {
    id: 'SU-001',
    domain: 'Substance Use',
    description: 'High-risk alcohol use (AUDIT >= 16)',
    evaluate: (d) =>
      d.substanceUse.alcoholAuditScore !== null &&
      d.substanceUse.alcoholAuditScore >= 16
  },
  {
    id: 'SU-002',
    domain: 'Substance Use',
    description: 'Dependent alcohol use (AUDIT >= 20)',
    evaluate: (d) =>
      d.substanceUse.alcoholAuditScore !== null &&
      d.substanceUse.alcoholAuditScore >= 20
  },
  {
    id: 'SU-003',
    domain: 'Substance Use',
    description: 'Active drug use',
    evaluate: (d) => d.substanceUse.drugUse === 'yes'
  },
  {
    id: 'SU-004',
    domain: 'Substance Use',
    description: 'Withdrawal risk present',
    evaluate: (d) => d.substanceUse.withdrawalRisk === 'yes'
  },

  // Medications
  {
    id: 'MED-001',
    domain: 'Medications',
    description: 'Medication non-compliance',
    evaluate: (d) => d.currentMedications.compliance === 'no'
  },

  // Social History
  {
    id: 'SOC-001',
    domain: 'Social History',
    description: 'Homeless or temporary housing',
    evaluate: (d) =>
      d.socialHistory.housing === 'homeless' ||
      d.socialHistory.housing === 'temporary'
  },
  {
    id: 'SOC-002',
    domain: 'Social History',
    description: 'Active legal issues',
    evaluate: (d) => d.socialHistory.legalIssues === 'yes'
  },
  {
    id: 'SOC-003',
    domain: 'Social History',
    description: 'Financial difficulties',
    evaluate: (d) => d.socialHistory.financialDifficulties === 'yes'
  },

  // Capacity & Consent
  {
    id: 'CC-001',
    domain: 'Capacity & Consent',
    description: 'Lacks decision-making capacity',
    evaluate: (d) =>
      d.capacityAndConsent.decisionMakingCapacity === 'lacks-capacity'
  },
  {
    id: 'CC-002',
    domain: 'Capacity & Consent',
    description: 'Fluctuating decision-making capacity',
    evaluate: (d) =>
      d.capacityAndConsent.decisionMakingCapacity === 'fluctuating'
  },

  // Legal Status
  {
    id: 'LS-001',
    domain: 'Legal Status',
    description: 'Involuntary admission',
    evaluate: (d) => d.demographics.legalStatus === 'involuntary'
  }
];

export { gafRules };
