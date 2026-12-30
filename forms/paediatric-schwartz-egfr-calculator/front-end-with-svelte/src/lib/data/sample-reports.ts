import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'SCH-2026-0001',
    patientIdentifier: 'PED-9801',
    patientName: 'Noah Ford',
    assessedDate: '2026-08-22',
    score: 109.5,
    riskBand: 'kdigo-g1-normal-paediatric',
    flagCount: 0
  },
  {
    id: 'SCH-2026-0002',
    patientIdentifier: 'PED-9802',
    patientName: 'Lily Moss',
    assessedDate: '2026-08-22',
    score: 43.8,
    riskBand: 'kdigo-g3-moderate-ckd',
    flagCount: 0
  },
  {
    id: 'SCH-2026-0003',
    patientIdentifier: 'PED-9803',
    patientName: 'Ethan Bell',
    assessedDate: '2026-08-22',
    score: 21.9,
    riskBand: 'kdigo-g4-g5-severe-ckd',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'SCH-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'PED-9801'
      },
      renal: {
        heightCm: 120,
        serumCreatinineUmolL: 40
      },
      note: {
        clinicalNotes: 'Normal paediatric renal screen.'
      }
    }
  },
  {
    id: 'SCH-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'PED-9801'
      },
      renal: {
        heightCm: 120,
        serumCreatinineUmolL: 60
      },
      note: {
        clinicalNotes: 'Normal paediatric renal screen.'
      }
    }
  },
  {
    id: 'SCH-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'PED-9801'
      },
      renal: {
        heightCm: 120,
        serumCreatinineUmolL: 100
      },
      note: {
        clinicalNotes: 'Normal paediatric renal screen.'
      }
    }
  }
];
