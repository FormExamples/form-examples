import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'CGC-2026-0001',
    patientIdentifier: 'REN-7001',
    patientName: 'Paul Ford',
    assessedDate: '2026-08-22',
    score: 109.3,
    riskBand: 'normal-or-mild',
    flagCount: 0
  },
  {
    id: 'CGC-2026-0002',
    patientIdentifier: 'REN-7002',
    patientName: 'Mary Shaw',
    assessedDate: '2026-08-22',
    score: 44.1,
    riskBand: 'moderate-impairment',
    flagCount: 0
  },
  {
    id: 'CGC-2026-0003',
    patientIdentifier: 'REN-7003',
    patientName: 'Arthur Bell',
    assessedDate: '2026-08-22',
    score: 12.1,
    riskBand: 'kidney-failure',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'CGC-2026-0001',
    data: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'REN-7001'
      },
      params: {
        ageYears: 45,
        dosingWeightKg: 75,
        serumCreatinineUmolL: 80,
        sex: 'male'
      },
      note: {
        clinicalNotes: 'DOAC initiation dosing check.'
      }
    }
  },
  {
    id: 'CGC-2026-0002',
    data: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'REN-7001'
      },
      params: {
        ageYears: 76,
        dosingWeightKg: 60,
        serumCreatinineUmolL: 102,
        sex: 'female'
      },
      note: {
        clinicalNotes: 'DOAC initiation dosing check.'
      }
    }
  },
  {
    id: 'CGC-2026-0003',
    data: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'REN-7001'
      },
      params: {
        ageYears: 80,
        dosingWeightKg: 55,
        serumCreatinineUmolL: 175,
        sex: 'female'
      },
      note: {
        clinicalNotes: 'DOAC initiation dosing check.'
      }
    }
  }
];
