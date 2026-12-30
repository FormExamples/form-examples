import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'IBW-2026-0001',
    patientIdentifier: 'IBW-8301',
    patientName: 'Sam Owen',
    assessedDate: '2026-08-22',
    score: 70.5,
    riskBand: 'aligned-with-ibw',
    flagCount: 0
  },
  {
    id: 'IBW-2026-0002',
    patientIdentifier: 'IBW-8302',
    patientName: 'Grace Hall',
    assessedDate: '2026-08-22',
    score: 56.9,
    riskBand: 'use-actual-body-weight-underweight',
    flagCount: 0
  },
  {
    id: 'IBW-2026-0003',
    patientIdentifier: 'IBW-8303',
    patientName: 'Carl Bell',
    assessedDate: '2026-08-22',
    score: 75.0,
    riskBand: 'use-adjusted-body-weight',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'IBW-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'IBW-8301'
      },
      body: {
        heightCm: 175,
        actualWeightKg: 72,
        sex: 'male'
      },
      note: {
        clinicalNotes: 'Lung-protective ventilation setup.'
      }
    }
  },
  {
    id: 'IBW-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'IBW-8301'
      },
      body: {
        heightCm: 165,
        actualWeightKg: 46,
        sex: 'female'
      },
      note: {
        clinicalNotes: 'Lung-protective ventilation setup.'
      }
    }
  },
  {
    id: 'IBW-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'IBW-8301'
      },
      body: {
        heightCm: 180,
        actualWeightKg: 125,
        sex: 'male'
      },
      note: {
        clinicalNotes: 'Lung-protective ventilation setup.'
      }
    }
  }
];
