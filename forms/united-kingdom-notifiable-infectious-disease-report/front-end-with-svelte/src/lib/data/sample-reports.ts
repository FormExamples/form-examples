import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'NOI-2026-0001',
    patientIdentifier: 'NOI-6701',
    patientName: 'Sam Owen',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'not-statutorily-notifiable',
    flagCount: 0
  },
  {
    id: 'NOI-2026-0002',
    patientIdentifier: 'NOI-6702',
    patientName: 'Lily Ross',
    assessedDate: '2026-08-22',
    score: 2,
    riskBand: 'written-notification-within-3-days',
    flagCount: 0
  },
  {
    id: 'NOI-2026-0003',
    patientIdentifier: 'NOI-6703',
    patientName: 'Noah Bell',
    assessedDate: '2026-08-22',
    score: 9,
    riskBand: 'urgent-telephone-ukhsa-now',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'NOI-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NOI-6701'
      },
      noids: {
        diseaseUrgency: 'not-notifiable',
        highRiskSetting: 'no',
        isolationImplemented: 'yes'
      },
      note: {
        clinicalNotes: 'Uncomplicated viral upper respiratory tract infection.'
      }
    }
  },
  {
    id: 'NOI-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NOI-6701'
      },
      noids: {
        diseaseUrgency: 'routine-3-day',
        highRiskSetting: 'no',
        isolationImplemented: 'yes'
      },
      note: {
        clinicalNotes: 'Uncomplicated viral upper respiratory tract infection.'
      }
    }
  },
  {
    id: 'NOI-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NOI-6701'
      },
      noids: {
        diseaseUrgency: 'urgent-phone',
        highRiskSetting: 'yes',
        isolationImplemented: 'no'
      },
      note: {
        clinicalNotes: 'Uncomplicated viral upper respiratory tract infection.'
      }
    }
  }
];
