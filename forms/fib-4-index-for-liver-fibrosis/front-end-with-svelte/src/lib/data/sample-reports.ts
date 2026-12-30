import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'FIB-2026-0001',
    patientIdentifier: 'LIV-2501',
    patientName: 'Rachel Webb',
    assessedDate: '2026-08-22',
    score: 0.86,
    riskBand: 'low-risk-fibrosis',
    flagCount: 0
  },
  {
    id: 'FIB-2026-0002',
    patientIdentifier: 'LIV-2502',
    patientName: 'Colin Price',
    assessedDate: '2026-08-22',
    score: 1.98,
    riskBand: 'indeterminate',
    flagCount: 1
  },
  {
    id: 'FIB-2026-0003',
    patientIdentifier: 'LIV-2503',
    patientName: 'Arthur Hayes',
    assessedDate: '2026-08-22',
    score: 4.94,
    riskBand: 'high-risk-fibrosis',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'FIB-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'LIV-2501'
      },
      labs: {
        ageYears: 45,
        astUL: 24,
        altUL: 25,
        platelets10e9L: 250
      },
      note: {
        clinicalNotes: 'Routine MASLD fibrosis screen.'
      }
    }
  },
  {
    id: 'FIB-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'LIV-2501'
      },
      labs: {
        ageYears: 70,
        astUL: 28,
        altUL: 25,
        platelets10e9L: 210
      },
      note: {
        clinicalNotes: 'Routine MASLD fibrosis screen.'
      }
    }
  },
  {
    id: 'FIB-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'LIV-2501'
      },
      labs: {
        ageYears: 28,
        astUL: 22,
        altUL: 25,
        platelets10e9L: 260
      },
      note: {
        clinicalNotes: 'Routine MASLD fibrosis screen.'
      }
    }
  }
];
