import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'WHT-2026-0001',
    patientIdentifier: 'WHT-8401',
    patientName: 'Amy Ward',
    assessedDate: '2026-08-22',
    score: 0.45,
    riskBand: 'healthy-central-adiposity',
    flagCount: 0
  },
  {
    id: 'WHT-2026-0002',
    patientIdentifier: 'WHT-8402',
    patientName: 'Mark Shaw',
    assessedDate: '2026-08-22',
    score: 0.54,
    riskBand: 'increased-central-adiposity',
    flagCount: 1
  },
  {
    id: 'WHT-2026-0003',
    patientIdentifier: 'WHT-8403',
    patientName: 'Brian Bell',
    assessedDate: '2026-08-22',
    score: 0.65,
    riskBand: 'high-central-adiposity',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'WHT-2026-0001',
    data: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'WHT-8401'
      },
      measures: {
        waistCm: 76,
        hipCm: 96,
        heightCm: 170,
        sex: 'female'
      },
      note: {
        clinicalNotes: 'Healthy waist-to-height ratio.'
      }
    }
  },
  {
    id: 'WHT-2026-0002',
    data: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'WHT-8401'
      },
      measures: {
        waistCm: 96,
        hipCm: 102,
        heightCm: 178,
        sex: 'male'
      },
      note: {
        clinicalNotes: 'Healthy waist-to-height ratio.'
      }
    }
  },
  {
    id: 'WHT-2026-0003',
    data: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'WHT-8401'
      },
      measures: {
        waistCm: 112,
        hipCm: 114,
        heightCm: 172,
        sex: 'female'
      },
      note: {
        clinicalNotes: 'Healthy waist-to-height ratio.'
      }
    }
  }
];
