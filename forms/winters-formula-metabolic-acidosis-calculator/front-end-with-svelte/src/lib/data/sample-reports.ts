import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'WNT-2026-0001',
    patientIdentifier: 'ABG-7401',
    patientName: 'Sam Kelly',
    assessedDate: '2026-08-22',
    score: 29.0,
    riskBand: 'appropriate-respiratory-compensation',
    flagCount: 0
  },
  {
    id: 'WNT-2026-0002',
    patientIdentifier: 'ABG-7402',
    patientName: 'Lucy Hall',
    assessedDate: '2026-08-22',
    score: 29.0,
    riskBand: 'concomitant-respiratory-alkalosis',
    flagCount: 0
  },
  {
    id: 'WNT-2026-0003',
    patientIdentifier: 'ABG-7403',
    patientName: 'Mark Dunn',
    assessedDate: '2026-08-22',
    score: 29.0,
    riskBand: 'concomitant-respiratory-acidosis',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'WNT-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr L. Meyer',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ABG-7401'
      },
      abg: {
        bicarbonateMmolL: 14,
        actualPaco2MmHg: 29
      },
      note: {
        clinicalNotes: 'DKA with appropriate Kussmaul compensation.'
      }
    }
  },
  {
    id: 'WNT-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr L. Meyer',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ABG-7401'
      },
      abg: {
        bicarbonateMmolL: 14,
        actualPaco2MmHg: 20
      },
      note: {
        clinicalNotes: 'DKA with appropriate Kussmaul compensation.'
      }
    }
  },
  {
    id: 'WNT-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr L. Meyer',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ABG-7401'
      },
      abg: {
        bicarbonateMmolL: 14,
        actualPaco2MmHg: 42
      },
      note: {
        clinicalNotes: 'DKA with appropriate Kussmaul compensation.'
      }
    }
  }
];
