import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'IPS-2026-0001',
    patientIdentifier: 'URO-5501',
    patientName: 'Derek Shaw',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'mild-luts',
    flagCount: 0
  },
  {
    id: 'IPS-2026-0002',
    patientIdentifier: 'URO-5502',
    patientName: 'Ray Foster',
    assessedDate: '2026-08-22',
    score: 14,
    riskBand: 'moderate-luts',
    flagCount: 0
  },
  {
    id: 'IPS-2026-0003',
    patientIdentifier: 'URO-5503',
    patientName: 'Barry Long',
    assessedDate: '2026-08-22',
    score: 28,
    riskBand: 'severe-luts',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'IPS-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr K. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'urology'
      },
      identification: {
        patientIdentifier: 'URO-5501'
      },
      ipss: {
        q1IncompleteEmptying: '0',
        q2Frequency: '0',
        q3Intermittency: '0',
        q4Urgency: '0',
        q5WeakStream: '0',
        q6Straining: '0',
        q7Nocturia: '0',
        q8QualityOfLife: '0'
      },
      note: {
        clinicalNotes: 'Minimal urinary symptoms.'
      }
    }
  },
  {
    id: 'IPS-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr K. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'urology'
      },
      identification: {
        patientIdentifier: 'URO-5501'
      },
      ipss: {
        q1IncompleteEmptying: '1',
        q2Frequency: '1',
        q3Intermittency: '1',
        q4Urgency: '1',
        q5WeakStream: '1',
        q6Straining: '1',
        q7Nocturia: '1',
        q8QualityOfLife: '1'
      },
      note: {
        clinicalNotes: 'Minimal urinary symptoms.'
      }
    }
  },
  {
    id: 'IPS-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr K. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'urology'
      },
      identification: {
        patientIdentifier: 'URO-5501'
      },
      ipss: {
        q1IncompleteEmptying: '2',
        q2Frequency: '2',
        q3Intermittency: '2',
        q4Urgency: '2',
        q5WeakStream: '2',
        q6Straining: '2',
        q7Nocturia: '2',
        q8QualityOfLife: '3'
      },
      note: {
        clinicalNotes: 'Minimal urinary symptoms.'
      }
    }
  }
];
