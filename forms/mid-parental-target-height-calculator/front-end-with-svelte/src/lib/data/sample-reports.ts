import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'MPH-2026-0001',
    patientIdentifier: 'GRW-9701',
    patientName: 'Leo Bell',
    assessedDate: '2026-08-22',
    score: 177.5,
    riskBand: 'standard-genetic-target-range',
    flagCount: 0
  },
  {
    id: 'MPH-2026-0002',
    patientIdentifier: 'GRW-9702',
    patientName: 'Mia Ford',
    assessedDate: '2026-08-22',
    score: 146.5,
    riskBand: 'extreme-familial-target-range',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'MPH-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'paediatric-endocrinology'
      },
      identification: {
        patientIdentifier: 'GRW-9701'
      },
      growth: {
        motherHeightCm: 164,
        fatherHeightCm: 178,
        childSex: 'male'
      },
      note: {
        clinicalNotes: 'Child tracking along 50th centile matching target.'
      }
    }
  },
  {
    id: 'MPH-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'paediatric-endocrinology'
      },
      identification: {
        patientIdentifier: 'GRW-9701'
      },
      growth: {
        motherHeightCm: 148,
        fatherHeightCm: 158,
        childSex: 'female'
      },
      note: {
        clinicalNotes: 'Child tracking along 50th centile matching target.'
      }
    }
  }
];
