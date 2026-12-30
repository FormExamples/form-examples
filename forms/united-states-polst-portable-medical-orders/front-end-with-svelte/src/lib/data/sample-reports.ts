import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'POL-2026-0001',
    patientIdentifier: 'POL-5201',
    patientName: 'Martha King',
    assessedDate: '2026-08-22',
    score: 1,
    riskBand: 'valid-dnr-order',
    flagCount: 0
  },
  {
    id: 'POL-2026-0002',
    patientIdentifier: 'POL-5202',
    patientName: 'Robert Hayes',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'valid-full-code',
    flagCount: 0
  },
  {
    id: 'POL-2026-0003',
    patientIdentifier: 'POL-5203',
    patientName: 'Diane Lee',
    assessedDate: '2026-08-22',
    score: 2,
    riskBand: 'invalid-conflict-or-unsigned',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'POL-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'palliative-hospice'
      },
      identification: {
        patientIdentifier: 'POL-5201'
      },
      orders: {
        cprOrder: 'dnr',
        medicalInterventions: 'comfort-focused',
        artificialNutrition: 'none'
      },
      signatures: {
        clinicianSigned: 'yes',
        patientOrSurrogateSigned: 'yes'
      },
      note: {
        clinicalNotes: 'Goals-of-care conversation completed with patient and spouse.'
      }
    }
  },
  {
    id: 'POL-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'palliative-hospice'
      },
      identification: {
        patientIdentifier: 'POL-5201'
      },
      orders: {
        cprOrder: 'attempt-cpr',
        medicalInterventions: 'full-treatment',
        artificialNutrition: 'trial-period'
      },
      signatures: {
        clinicianSigned: 'yes',
        patientOrSurrogateSigned: 'yes'
      },
      note: {
        clinicalNotes: 'Goals-of-care conversation completed with patient and spouse.'
      }
    }
  },
  {
    id: 'POL-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'palliative-hospice'
      },
      identification: {
        patientIdentifier: 'POL-5201'
      },
      orders: {
        cprOrder: 'attempt-cpr',
        medicalInterventions: 'comfort-focused',
        artificialNutrition: 'none'
      },
      signatures: {
        clinicianSigned: 'no',
        patientOrSurrogateSigned: 'yes'
      },
      note: {
        clinicalNotes: 'Goals-of-care conversation completed with patient and spouse.'
      }
    }
  }
];
