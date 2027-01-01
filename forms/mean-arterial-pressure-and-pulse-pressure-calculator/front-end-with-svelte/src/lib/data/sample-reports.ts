import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'MAP-2026-0001',
    patientIdentifier: 'HD-7601',
    patientName: 'Emma Clark',
    assessedDate: '2026-08-22',
    score: 90,
    riskBand: 'normal-perfusion',
    flagCount: 0
  },
  {
    id: 'MAP-2026-0002',
    patientIdentifier: 'HD-7602',
    patientName: 'Alan West',
    assessedDate: '2026-08-22',
    score: 130,
    riskBand: 'hypertensive-elevation',
    flagCount: 0
  },
  {
    id: 'MAP-2026-0003',
    patientIdentifier: 'HD-7603',
    patientName: 'Ian Grant',
    assessedDate: '2026-08-22',
    score: 57,
    riskBand: 'haemodynamic-instability-shock',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'MAP-2026-0001',
    data: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'HD-7601'
      },
      vitals: {
        systolicBpMmHg: 120,
        diastolicBpMmHg: 75,
        heartRateBpm: 72
      },
      note: {
        clinicalNotes: 'Haemodynamically stable.'
      }
    }
  },
  {
    id: 'MAP-2026-0002',
    data: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'HD-7601'
      },
      vitals: {
        systolicBpMmHg: 180,
        diastolicBpMmHg: 105,
        heartRateBpm: 78
      },
      note: {
        clinicalNotes: 'Haemodynamically stable.'
      }
    }
  },
  {
    id: 'MAP-2026-0003',
    data: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'HD-7601'
      },
      vitals: {
        systolicBpMmHg: 84,
        diastolicBpMmHg: 44,
        heartRateBpm: 118
      },
      note: {
        clinicalNotes: 'Haemodynamically stable.'
      }
    }
  }
];
