import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'KFR-2026-0001',
    patientIdentifier: 'CKD-3101',
    patientName: 'Joan Baker',
    assessedDate: '2026-08-22',
    score: 0.4,
    riskBand: 'low-risk',
    flagCount: 0
  },
  {
    id: 'KFR-2026-0002',
    patientIdentifier: 'CKD-3102',
    patientName: 'Kenneth Gray',
    assessedDate: '2026-08-22',
    score: 3.8,
    riskBand: 'moderate-risk',
    flagCount: 0
  },
  {
    id: 'KFR-2026-0003',
    patientIdentifier: 'CKD-3103',
    patientName: 'Rajesh Patel',
    assessedDate: '2026-08-22',
    score: 68.4,
    riskBand: 'high-risk',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'KFR-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr V. Shah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'CKD-3101'
      },
      labs: {
        ageYears: 72,
        sex: 'female',
        egfrMlMin: 52,
        uacrMgMmol: 2.0
      },
      note: {
        clinicalNotes: 'Stable CKD G3aA1.'
      }
    }
  },
  {
    id: 'KFR-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr V. Shah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'CKD-3101'
      },
      labs: {
        ageYears: 55,
        sex: 'male',
        egfrMlMin: 68,
        uacrMgMmol: 5.0
      },
      note: {
        clinicalNotes: 'Stable CKD G3aA1.'
      }
    }
  },
  {
    id: 'KFR-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr V. Shah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'CKD-3101'
      },
      labs: {
        ageYears: 65,
        sex: 'male',
        egfrMlMin: 40,
        uacrMgMmol: 12.0
      },
      note: {
        clinicalNotes: 'Stable CKD G3aA1.'
      }
    }
  }
];
