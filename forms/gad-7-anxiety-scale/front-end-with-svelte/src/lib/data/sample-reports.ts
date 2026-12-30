import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'GAD-2026-0001',
    patientIdentifier: 'MH-4601',
    patientName: 'Sophie Wood',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'minimal-anxiety',
    flagCount: 0
  },
  {
    id: 'GAD-2026-0002',
    patientIdentifier: 'MH-4602',
    patientName: 'James Reid',
    assessedDate: '2026-08-22',
    score: 14,
    riskBand: 'moderate-anxiety',
    flagCount: 1
  },
  {
    id: 'GAD-2026-0003',
    patientIdentifier: 'MH-4603',
    patientName: 'Maya Khan',
    assessedDate: '2026-08-22',
    score: 21,
    riskBand: 'severe-anxiety',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'GAD-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr R. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:15',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-4601'
      },
      gad: {
        q1Nervous: '0',
        q2UncontrollableWorry: '0',
        q3ExcessiveWorry: '0',
        q4TroubleRelaxing: '0',
        q5Restless: '0',
        q6Irritable: '0',
        q7Afraid: '0'
      },
      note: {
        clinicalNotes: 'Routine anxiety screen.'
      }
    }
  },
  {
    id: 'GAD-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr R. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:15',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-4601'
      },
      gad: {
        q1Nervous: '1',
        q2UncontrollableWorry: '1',
        q3ExcessiveWorry: '1',
        q4TroubleRelaxing: '1',
        q5Restless: '1',
        q6Irritable: '1',
        q7Afraid: '1'
      },
      note: {
        clinicalNotes: 'Routine anxiety screen.'
      }
    }
  },
  {
    id: 'GAD-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr R. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:15',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-4601'
      },
      gad: {
        q1Nervous: '2',
        q2UncontrollableWorry: '2',
        q3ExcessiveWorry: '2',
        q4TroubleRelaxing: '2',
        q5Restless: '2',
        q6Irritable: '2',
        q7Afraid: '2'
      },
      note: {
        clinicalNotes: 'Routine anxiety screen.'
      }
    }
  }
];
