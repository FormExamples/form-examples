import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'PRT-2026-0001',
    patientIdentifier: 'PRE-1001',
    patientName: 'Baby Ford',
    assessedDate: '2026-08-22',
    score: 20.0,
    riskBand: 'term-no-adjustment-needed',
    flagCount: 0
  },
  {
    id: 'PRT-2026-0002',
    patientIdentifier: 'PRE-1002',
    patientName: 'Baby Ward',
    assessedDate: '2026-08-22',
    score: 14.0,
    riskBand: 'moderate-late-preterm-adjust-to-1y',
    flagCount: 1
  },
  {
    id: 'PRT-2026-0003',
    patientIdentifier: 'PRE-1003',
    patientName: 'Baby Moss',
    assessedDate: '2026-08-22',
    score: 8.0,
    riskBand: 'very-or-extremely-preterm-adjust-to-2y',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'PRT-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'neonatal-follow-up'
      },
      identification: {
        patientIdentifier: 'PRE-1001'
      },
      preterm: {
        chronologicalAgeWeeks: 20,
        gestationAtBirthWeeks: 39
      },
      note: {
        clinicalNotes: 'Born at 39 weeks term.'
      }
    }
  },
  {
    id: 'PRT-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'neonatal-follow-up'
      },
      identification: {
        patientIdentifier: 'PRE-1001'
      },
      preterm: {
        chronologicalAgeWeeks: 20,
        gestationAtBirthWeeks: 34
      },
      note: {
        clinicalNotes: 'Born at 39 weeks term.'
      }
    }
  },
  {
    id: 'PRT-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'neonatal-follow-up'
      },
      identification: {
        patientIdentifier: 'PRE-1001'
      },
      preterm: {
        chronologicalAgeWeeks: 20,
        gestationAtBirthWeeks: 28
      },
      note: {
        clinicalNotes: 'Born at 39 weeks term.'
      }
    }
  }
];
