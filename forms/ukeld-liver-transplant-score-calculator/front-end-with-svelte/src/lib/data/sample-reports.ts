import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'UKL-2026-0001',
    patientIdentifier: 'UKL-1401',
    patientName: 'Owen Moss',
    assessedDate: '2026-08-22',
    score: 48,
    riskBand: 'below-listing-threshold',
    flagCount: 0
  },
  {
    id: 'UKL-2026-0002',
    patientIdentifier: 'UKL-1402',
    patientName: 'Gary Ford',
    assessedDate: '2026-08-22',
    score: 55,
    riskBand: 'meets-nhsbt-listing-threshold',
    flagCount: 1
  },
  {
    id: 'UKL-2026-0003',
    patientIdentifier: 'UKL-1403',
    patientName: 'Derek Bell',
    assessedDate: '2026-08-22',
    score: 66,
    riskBand: 'high-mortality-urgent-transplant',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'UKL-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'UKL-1401'
      },
      labs: {
        inr: 1.1,
        creatinineUmolL: 70,
        bilirubinUmolL: 18,
        sodiumMmolL: 140
      },
      note: {
        clinicalNotes: 'Compensated cirrhosis outpatient review.'
      }
    }
  },
  {
    id: 'UKL-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'UKL-1401'
      },
      labs: {
        inr: 1.7,
        creatinineUmolL: 110,
        bilirubinUmolL: 65,
        sodiumMmolL: 134
      },
      note: {
        clinicalNotes: 'Compensated cirrhosis outpatient review.'
      }
    }
  },
  {
    id: 'UKL-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'UKL-1401'
      },
      labs: {
        inr: 2.6,
        creatinineUmolL: 220,
        bilirubinUmolL: 250,
        sodiumMmolL: 126
      },
      note: {
        clinicalNotes: 'Compensated cirrhosis outpatient review.'
      }
    }
  }
];
