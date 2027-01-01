import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'PKY-2026-0001',
    patientIdentifier: 'SMK-8101',
    patientName: 'Sarah Hill',
    assessedDate: '2026-08-22',
    score: 0.0,
    riskBand: 'low-or-no-exposure',
    flagCount: 0
  },
  {
    id: 'PKY-2026-0002',
    patientIdentifier: 'SMK-8102',
    patientName: 'Kevin Cole',
    assessedDate: '2026-08-22',
    score: 15.0,
    riskBand: 'moderate-heavy-exposure',
    flagCount: 1
  },
  {
    id: 'PKY-2026-0003',
    patientIdentifier: 'SMK-8103',
    patientName: 'Terry Shaw',
    assessedDate: '2026-08-22',
    score: 35.0,
    riskBand: 'ldct-screening-eligible',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'PKY-2026-0001',
    data: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'SMK-8101'
      },
      smoking: {
        ageYears: 45,
        cigarettesPerDay: 0,
        yearsSmoked: 0,
        yearsSinceQuit: 0,
        smokingStatus: 'never'
      },
      note: {
        clinicalNotes: 'Lifelong non-smoker.'
      }
    }
  },
  {
    id: 'PKY-2026-0002',
    data: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'SMK-8101'
      },
      smoking: {
        ageYears: 42,
        cigarettesPerDay: 15,
        yearsSmoked: 20,
        yearsSinceQuit: 0,
        smokingStatus: 'current'
      },
      note: {
        clinicalNotes: 'Lifelong non-smoker.'
      }
    }
  },
  {
    id: 'PKY-2026-0003',
    data: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'SMK-8101'
      },
      smoking: {
        ageYears: 62,
        cigarettesPerDay: 20,
        yearsSmoked: 35,
        yearsSinceQuit: 0,
        smokingStatus: 'current'
      },
      note: {
        clinicalNotes: 'Lifelong non-smoker.'
      }
    }
  }
];
