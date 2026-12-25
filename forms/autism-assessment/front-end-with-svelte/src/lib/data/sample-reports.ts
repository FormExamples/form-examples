import type { AQ10Questionnaire, AssessmentData } from '#lib/engine/types.js';
import { aq10ScoringDirections } from '#lib/engine/aq10-rules.js';
import { aq10ScoreFromResponse } from '#lib/engine/utils.js';
import { calculateAQ10 } from '#lib/engine/aq10-grader.js';
import { detectAdditionalFlags } from '#lib/engine/flagged-issues.js';
import { createDefaultAssessment } from '#lib/stores/assessment.svelte.js';

/** A sample assessment: an identifier and the full data the engine grades. */
export interface SampleAssessment {
  id: string;
  patientName: string;
  assessedDate: string;
  data: AssessmentData;
}

/** A row in the clinician dashboard, derived by running the shared engine. */
export interface DashboardRow {
  id: string;
  patientName: string;
  assessedDate: string;
  aq10Score: number | null;
  aq10Category: string;
  flagCount: number;
}

/** The ten answers and their scores; `scoring[i]` true means an answer that scores 1. */
function answers(scoring: boolean[]): AQ10Questionnaire {
  const q = createDefaultAssessment().aq10Questionnaire;
  const raw: Record<string, string> = {};
  scoring.forEach((scores, i) => {
    const key = `q${i + 1}` as Exclude<keyof AQ10Questionnaire, 'rawResponses'>;
    const agrees = (aq10ScoringDirections[i + 1] === 'agree') === scores;
    raw[key] = agrees ? 'definitely-agree' : 'definitely-disagree';
    q[key] = aq10ScoreFromResponse(i + 1, raw[key]);
  });
  return { ...q, rawResponses: raw };
}

function sample(
  givenName: string,
  familyName: string,
  dob: string,
  sex: 'male' | 'female' | 'other',
  scoreCount: number
): AssessmentData {
  const a = createDefaultAssessment();
  a.demographics = { ...a.demographics, givenName, familyName, dateOfBirth: dob, sex };
  a.aq10Questionnaire = answers(Array.from({ length: 10 }, (_, i) => i < scoreCount));
  return a;
}

/** The sample assessments, keyed by stable id (used to seed the wizard). */
export const sampleAssessments: SampleAssessment[] = [
  {
    id: 'AT-2026-0001',
    patientName: 'Smith, John',
    assessedDate: '2026-06-10',
    data: sample('John', 'Smith', '2012-04-12', 'male', 1)
  },
  {
    id: 'AT-2026-0002',
    patientName: 'Patel, Priya',
    assessedDate: '2026-06-12',
    data: sample('Priya', 'Patel', '2010-09-30', 'female', 4)
  },
  {
    id: 'AT-2026-0003',
    patientName: 'Jones, Margaret',
    assessedDate: '2026-06-15',
    data: sample('Margaret', 'Jones', '2008-01-22', 'female', 7)
  },
  {
    id: 'AT-2026-0004',
    patientName: 'Williams, David',
    assessedDate: '2026-06-18',
    data: sample('David', 'Williams', '2009-11-03', 'male', 10)
  }
];

/** Dashboard rows derived by running the shared engine over each sample. */
export const sampleAssessmentRows: DashboardRow[] = sampleAssessments.map((s) => {
  const { aq10Score, aq10CategoryLabel } = calculateAQ10(s.data);
  return {
    id: s.id,
    patientName: s.patientName,
    assessedDate: s.assessedDate,
    aq10Score,
    aq10Category: aq10CategoryLabel,
    flagCount: detectAdditionalFlags(s.data).length
  };
});
