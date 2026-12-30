import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'GNZ-2026-0001',
    patientIdentifier: 'IRN-7501',
    patientName: 'Claire Ford',
    assessedDate: '2026-08-22',
    score: 500,
    riskBand: 'stores-repletion-only',
    flagCount: 0
  },
  {
    id: 'GNZ-2026-0002',
    patientIdentifier: 'IRN-7502',
    patientName: 'Hannah Moss',
    assessedDate: '2026-08-22',
    score: 812,
    riskBand: 'single-infusion-iv-iron',
    flagCount: 0
  },
  {
    id: 'GNZ-2026-0003',
    patientIdentifier: 'IRN-7503',
    patientName: 'David Shaw',
    assessedDate: '2026-08-22',
    score: 1340,
    riskBand: 'multi-dose-iv-iron',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'GNZ-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr C. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'haematology'
      },
      identification: {
        patientIdentifier: 'IRN-7501'
      },
      iron: {
        weightKg: 65,
        targetHbGDl: 13.0,
        actualHbGDl: 13.0
      },
      note: {
        clinicalNotes: 'Non-anaemic iron deficiency stores replenishment.'
      }
    }
  },
  {
    id: 'GNZ-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr C. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'haematology'
      },
      identification: {
        patientIdentifier: 'IRN-7501'
      },
      iron: {
        weightKg: 25,
        targetHbGDl: 13.0,
        actualHbGDl: 10.0
      },
      note: {
        clinicalNotes: 'Non-anaemic iron deficiency stores replenishment.'
      }
    }
  },
  {
    id: 'GNZ-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr C. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'haematology'
      },
      identification: {
        patientIdentifier: 'IRN-7501'
      },
      iron: {
        weightKg: 70,
        targetHbGDl: 13.0,
        actualHbGDl: 8.0
      },
      note: {
        clinicalNotes: 'Non-anaemic iron deficiency stores replenishment.'
      }
    }
  }
];
