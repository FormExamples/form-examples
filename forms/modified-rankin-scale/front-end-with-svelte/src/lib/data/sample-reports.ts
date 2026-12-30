import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'MRS-2026-0001',
    patientIdentifier: 'STR-4001',
    patientName: 'Claire Jenkins',
    assessedDate: '2026-08-22',
    score: 1,
    riskBand: 'functional-independence',
    flagCount: 0
  },
  {
    id: 'MRS-2026-0002',
    patientIdentifier: 'STR-4002',
    patientName: 'George Bailey',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'moderate-disability',
    flagCount: 0
  },
  {
    id: 'MRS-2026-0003',
    patientIdentifier: 'STR-4003',
    patientName: 'Joyce Ward',
    assessedDate: '2026-08-22',
    score: 5,
    riskBand: 'severe-dependency',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'MRS-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr E. Novak',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'stroke-unit'
      },
      identification: {
        patientIdentifier: 'STR-4001'
      },
      mrs: {
        mrsGrade: '0',
        assessmentTimepoint: 'pre-morbid'
      },
      note: {
        clinicalNotes: 'Independent in all daily activities post-thrombolysis.'
      }
    }
  },
  {
    id: 'MRS-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr E. Novak',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'stroke-unit'
      },
      identification: {
        patientIdentifier: 'STR-4001'
      },
      mrs: {
        mrsGrade: '1',
        assessmentTimepoint: '90-day-follow-up'
      },
      note: {
        clinicalNotes: 'Independent in all daily activities post-thrombolysis.'
      }
    }
  },
  {
    id: 'MRS-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr E. Novak',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'stroke-unit'
      },
      identification: {
        patientIdentifier: 'STR-4001'
      },
      mrs: {
        mrsGrade: '2',
        assessmentTimepoint: 'discharge'
      },
      note: {
        clinicalNotes: 'Independent in all daily activities post-thrombolysis.'
      }
    }
  }
];
