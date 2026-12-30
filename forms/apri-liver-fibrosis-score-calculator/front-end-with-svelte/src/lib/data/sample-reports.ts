import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'APR-2026-0001',
    patientIdentifier: 'APR-1601',
    patientName: 'Sam Ford',
    assessedDate: '2026-08-22',
    score: 0.25,
    riskBand: 'low-probability-fibrosis',
    flagCount: 0
  },
  {
    id: 'APR-2026-0002',
    patientIdentifier: 'APR-1602',
    patientName: 'Karen Bell',
    assessedDate: '2026-08-22',
    score: 1.67,
    riskBand: 'significant-fibrosis-likely',
    flagCount: 1
  },
  {
    id: 'APR-2026-0003',
    patientIdentifier: 'APR-1603',
    patientName: 'Frank Moss',
    assessedDate: '2026-08-22',
    score: 3.0,
    riskBand: 'high-probability-cirrhosis',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'APR-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'APR-1601'
      },
      labs: {
        astUL: 24,
        astUpperLimitNormalUL: 40,
        platelets10e9L: 240
      },
      note: {
        clinicalNotes: 'Chronic HBV non-invasive fibrosis monitoring.'
      }
    }
  },
  {
    id: 'APR-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'APR-1601'
      },
      labs: {
        astUL: 60,
        astUpperLimitNormalUL: 40,
        platelets10e9L: 180
      },
      note: {
        clinicalNotes: 'Chronic HBV non-invasive fibrosis monitoring.'
      }
    }
  },
  {
    id: 'APR-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'APR-1601'
      },
      labs: {
        astUL: 80,
        astUpperLimitNormalUL: 40,
        platelets10e9L: 120
      },
      note: {
        clinicalNotes: 'Chronic HBV non-invasive fibrosis monitoring.'
      }
    }
  }
];
