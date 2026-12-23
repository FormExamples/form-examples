import type { AssessmentData, LinguisticRating, OETGrade } from '#lib/engine/types.js';
import { emptyAssessment } from '#lib/engine/factory.js';
import { detectAdditionalFlags } from '#lib/engine/flagged-issues.js';
import { gradeOET } from '#lib/engine/oet-grader.js';
import { gradeText } from '#lib/engine/utils.js';

/** A sample assessment: an identifier and the full data the engine grades. */
export interface SampleAssessment {
  id: string;
  data: AssessmentData;
}

/** A row in the assessment-lead dashboard, derived by running the shared engine. */
export interface DashboardRow {
  id: string;
  candidateName: string;
  testDate: string;
  examinerName: string;
  grade: OETGrade;
  /** The grade as shown, for example "Grade B" or "Incomplete". */
  gradeText: string;
  score: number | null;
  flagCount: number;
}

function rate(
  intelligibility: number | null,
  fluency: number | null,
  appropriatenessOfLanguage: number | null,
  resourcesOfGrammarAndExpression: number | null
): LinguisticRating {
  return {
    intelligibility,
    fluency,
    appropriatenessOfLanguage,
    resourcesOfGrammarAndExpression
  };
}

/** Strong across all linguistic and clinical criteria. */
function gradeA(): AssessmentData {
  const d = emptyAssessment();
  Object.assign(d.candidate, {
    candidateId: 'OET-90021',
    candidateName: 'Ferreira, Ana',
    examinerName: 'Dr H. Okafor',
    testCentre: 'London test centre',
    testDate: '2026-05-04',
    firstLanguage: 'Portuguese',
    countryOfTraining: 'Portugal',
    yearsOfExperience: '6-10'
  });
  Object.assign(d.rolePlay1, {
    scenarioTitle: 'Feverish child',
    scenarioSummary: 'Take a focused history',
    patientRole: 'Anxious parent of a feverish child',
    setting: 'GP surgery',
    safetyCriticality: 'standard',
    examinerNotes: 'Excellent rapport; clear, empathetic questioning.'
  });
  Object.assign(d.rolePlay2, {
    scenarioTitle: 'New diagnosis of type 2 diabetes',
    scenarioSummary: 'Explain the diagnosis and its management',
    patientRole: 'Patient newly diagnosed with diabetes',
    setting: 'Outpatient clinic',
    safetyCriticality: 'standard',
    examinerNotes: 'Structured explanation, checked understanding throughout.'
  });
  d.linguisticRolePlay1 = rate(6, 6, 5, 6);
  d.linguisticRolePlay2 = rate(6, 6, 6, 6);
  Object.assign(d.clinicalIndicators, {
    relationshipBuilding: 3,
    understandingPatientPerspective: 3,
    providingStructure: 3,
    informationGathering: 3,
    informationGiving: 3,
    examinerNotes: 'Outstanding patient-centred consultation.'
  });
  return d;
}

/** Good professional proficiency. */
function gradeB(): AssessmentData {
  const d = emptyAssessment();
  Object.assign(d.candidate, {
    candidateId: 'OET-90034',
    candidateName: 'Zhang, Wei',
    examinerName: 'Dr H. Okafor',
    testCentre: 'Manchester test centre',
    testDate: '2026-05-06',
    firstLanguage: 'Mandarin',
    countryOfTraining: 'China',
    yearsOfExperience: '3-5'
  });
  Object.assign(d.rolePlay1, {
    scenarioTitle: 'Pain after an operation',
    scenarioSummary: 'Assess the pain and reassure',
    patientRole: 'Post-operative patient in pain',
    setting: 'Hospital ward',
    safetyCriticality: 'standard',
    examinerNotes: 'Good history; occasional hesitation.'
  });
  Object.assign(d.rolePlay2, {
    scenarioTitle: 'Chest pain',
    scenarioSummary: 'Explain the investigations',
    patientRole: 'Patient with chest pain',
    setting: 'Emergency department',
    safetyCriticality: 'high',
    examinerNotes: 'Clear plan, minor lapses in register.'
  });
  d.linguisticRolePlay1 = rate(5, 4, 5, 4);
  d.linguisticRolePlay2 = rate(5, 5, 4, 5);
  Object.assign(d.clinicalIndicators, {
    relationshipBuilding: 3,
    understandingPatientPerspective: 2,
    providingStructure: 3,
    informationGathering: 3,
    informationGiving: 2,
    examinerNotes: 'Solid, safe consultation.'
  });
  return d;
}

/** Below the grade most UK regulators ask for. */
function gradeC(): AssessmentData {
  const d = emptyAssessment();
  Object.assign(d.candidate, {
    candidateId: 'OET-90048',
    candidateName: 'Adeyemi, Olu',
    examinerName: 'Dr S. Marsh',
    testCentre: 'Birmingham test centre',
    testDate: '2026-05-08',
    firstLanguage: 'Yoruba',
    countryOfTraining: 'Nigeria',
    yearsOfExperience: '0-2'
  });
  Object.assign(d.rolePlay1, {
    scenarioTitle: 'Persistent cough',
    scenarioSummary: 'Take a history',
    patientRole: 'Elderly patient with a cough',
    setting: 'Community clinic',
    safetyCriticality: 'low',
    examinerNotes: 'Frequent grammatical slips; rapport adequate.'
  });
  Object.assign(d.rolePlay2, {
    scenarioTitle: 'Starting a new medicine',
    scenarioSummary: 'Explain the dose',
    patientRole: 'Patient starting a new medicine',
    setting: 'GP surgery',
    safetyCriticality: 'standard',
    examinerNotes: 'Explanation incomplete; understanding not checked.'
  });
  d.linguisticRolePlay1 = rate(4, 3, 3, 3);
  d.linguisticRolePlay2 = rate(4, 3, 3, 3);
  Object.assign(d.clinicalIndicators, {
    relationshipBuilding: 2,
    understandingPatientPerspective: 2,
    providingStructure: 2,
    informationGathering: 2,
    informationGiving: 1,
    examinerNotes: 'Needs further practice in information-giving.'
  });
  return d;
}

/** Role-play 2 not finished, so its ratings are missing and the grade is withheld. */
function partlyRated(): AssessmentData {
  const d = emptyAssessment();
  Object.assign(d.candidate, {
    candidateId: 'OET-90052',
    candidateName: 'Haddad, Rana',
    examinerName: 'Dr S. Marsh',
    testCentre: 'Leeds test centre',
    testDate: '2026-05-10',
    firstLanguage: 'Arabic',
    countryOfTraining: 'Jordan',
    yearsOfExperience: '3-5'
  });
  Object.assign(d.rolePlay1, {
    scenarioTitle: 'Headache',
    scenarioSummary: 'Take a history',
    patientRole: 'Patient with a headache',
    setting: 'GP surgery',
    safetyCriticality: 'standard',
    examinerNotes: 'Clear questions, good pace.'
  });
  Object.assign(d.rolePlay2, {
    scenarioTitle: 'Awaiting results',
    scenarioSummary: 'Explain the next steps',
    patientRole: 'Patient awaiting results',
    setting: 'Outpatient clinic',
    safetyCriticality: 'standard',
    examinerNotes: 'Role-play could not be completed in time.'
  });
  d.linguisticRolePlay1 = rate(5, 5, 4, 5);
  d.linguisticRolePlay2 = rate(null, null, null, null);
  Object.assign(d.clinicalIndicators, {
    relationshipBuilding: 3,
    understandingPatientPerspective: 2,
    providingStructure: 3,
    informationGathering: 3,
    informationGiving: null,
    examinerNotes: ''
  });
  return d;
}

/** The sample assessments, keyed by stable id (used to seed the wizard). */
export const sampleAssessments: SampleAssessment[] = [
  { id: 'EN-2026-0001', data: gradeA() },
  { id: 'EN-2026-0002', data: gradeB() },
  { id: 'EN-2026-0003', data: gradeC() },
  { id: 'EN-2026-0004', data: partlyRated() }
];

/** Dashboard rows derived by running the shared engine over each sample. */
export const sampleAssessmentRows: DashboardRow[] = sampleAssessments.map((s) => {
  const g = gradeOET(s.data);
  return {
    id: s.id,
    candidateName: s.data.candidate.candidateName,
    testDate: s.data.candidate.testDate,
    examinerName: s.data.candidate.examinerName,
    grade: g.grade,
    gradeText: gradeText(g),
    score: g.scaledScore,
    flagCount: detectAdditionalFlags(s.data, g).length
  };
});
