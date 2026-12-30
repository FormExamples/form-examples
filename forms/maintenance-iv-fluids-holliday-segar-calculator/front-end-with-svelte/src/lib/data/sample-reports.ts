import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'HSI-2026-0001',
    patientIdentifier: 'IVF-7301',
    patientName: 'Lily Ward',
    assessedDate: '2026-08-22',
    score: 32.0,
    riskBand: 'standard-maintenance-rate',
    flagCount: 0
  },
  {
    id: 'HSI-2026-0002',
    patientIdentifier: 'IVF-7302',
    patientName: 'Noah Bell',
    assessedDate: '2026-08-22',
    score: 33.3,
    riskBand: 'restricted-maintenance-rate',
    flagCount: 1
  },
  {
    id: 'HSI-2026-0003',
    patientIdentifier: 'IVF-7303',
    patientName: 'Owen Ford',
    assessedDate: '2026-08-22',
    score: 100.0,
    riskBand: 'standard-maintenance-rate',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'HSI-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'IVF-7301'
      },
      fluid: {
        weightKg: 8,
        fluidRestriction: 'full-maintenance'
      },
      note: {
        clinicalNotes: 'Nil by mouth pre-op maintenance.'
      }
    }
  },
  {
    id: 'HSI-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'IVF-7301'
      },
      fluid: {
        weightKg: 15,
        fluidRestriction: 'two-thirds'
      },
      note: {
        clinicalNotes: 'Nil by mouth pre-op maintenance.'
      }
    }
  },
  {
    id: 'HSI-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'IVF-7301'
      },
      fluid: {
        weightKg: 75,
        fluidRestriction: 'full-maintenance'
      },
      note: {
        clinicalNotes: 'Nil by mouth pre-op maintenance.'
      }
    }
  }
];
