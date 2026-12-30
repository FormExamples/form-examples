import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'PHQ-2026-0001',
    patientIdentifier: 'MH-4501',
    patientName: 'Emma Brooks',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'minimal-depression',
    flagCount: 0
  },
  {
    id: 'PHQ-2026-0002',
    patientIdentifier: 'MH-4502',
    patientName: 'Luke Carter',
    assessedDate: '2026-08-22',
    score: 11,
    riskBand: 'moderate-depression',
    flagCount: 1
  },
  {
    id: 'PHQ-2026-0003',
    patientIdentifier: 'MH-4503',
    patientName: 'Nina Bell',
    assessedDate: '2026-08-22',
    score: 27,
    riskBand: 'severe-depression',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'PHQ-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr R. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-4501'
      },
      phq: {
        q1Anhedonia: '0',
        q2DepressedMood: '0',
        q3Sleep: '0',
        q4Fatigue: '0',
        q5Appetite: '0',
        q6Guilt: '0',
        q7Concentration: '0',
        q8Psychomotor: '0',
        q9SelfHarm: '0'
      },
      note: {
        clinicalNotes: 'Routine mood screen.'
      }
    }
  },
  {
    id: 'PHQ-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr R. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-4501'
      },
      phq: {
        q1Anhedonia: '1',
        q2DepressedMood: '1',
        q3Sleep: '1',
        q4Fatigue: '1',
        q5Appetite: '1',
        q6Guilt: '1',
        q7Concentration: '1',
        q8Psychomotor: '1',
        q9SelfHarm: '1'
      },
      note: {
        clinicalNotes: 'Routine mood screen.'
      }
    }
  },
  {
    id: 'PHQ-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr R. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-4501'
      },
      phq: {
        q1Anhedonia: '2',
        q2DepressedMood: '2',
        q3Sleep: '1',
        q4Fatigue: '1',
        q5Appetite: '1',
        q6Guilt: '1',
        q7Concentration: '1',
        q8Psychomotor: '1',
        q9SelfHarm: '1'
      },
      note: {
        clinicalNotes: 'Routine mood screen.'
      }
    }
  }
];
