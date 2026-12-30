import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'EDD-2026-0001',
    patientIdentifier: 'MAT-9601',
    patientName: 'Emma Hall',
    assessedDate: '2026-08-22',
    score: 9,
    riskBand: 'first-trimester',
    flagCount: 0
  },
  {
    id: 'EDD-2026-0002',
    patientIdentifier: 'MAT-9602',
    patientName: 'Sophie Bell',
    assessedDate: '2026-08-22',
    score: 30,
    riskBand: 'third-trimester',
    flagCount: 0
  },
  {
    id: 'EDD-2026-0003',
    patientIdentifier: 'MAT-9603',
    patientName: 'Maya Ford',
    assessedDate: '2026-08-22',
    score: 41,
    riskBand: 'post-term-induction-review',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'EDD-2026-0001',
    data: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'antenatal-clinic'
      },
      identification: {
        patientIdentifier: 'MAT-9601'
      },
      dating: {
        lmpDate: '2026-06-20',
        referenceDate: '2026-08-22',
        cycleLengthDays: 28
      },
      note: {
        clinicalNotes: 'Booking appointment at 9 weeks.'
      }
    }
  },
  {
    id: 'EDD-2026-0002',
    data: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'antenatal-clinic'
      },
      identification: {
        patientIdentifier: 'MAT-9601'
      },
      dating: {
        lmpDate: '2026-04-04',
        referenceDate: '2026-08-22',
        cycleLengthDays: 28
      },
      note: {
        clinicalNotes: 'Booking appointment at 9 weeks.'
      }
    }
  },
  {
    id: 'EDD-2026-0003',
    data: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'antenatal-clinic'
      },
      identification: {
        patientIdentifier: 'MAT-9601'
      },
      dating: {
        lmpDate: '2026-01-24',
        referenceDate: '2026-08-22',
        cycleLengthDays: 28
      },
      note: {
        clinicalNotes: 'Booking appointment at 9 weeks.'
      }
    }
  }
];
