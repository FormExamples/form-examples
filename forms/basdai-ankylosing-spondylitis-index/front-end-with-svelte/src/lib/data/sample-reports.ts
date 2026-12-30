import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'BSD-2026-0001',
    patientIdentifier: 'SPA-5401',
    patientName: 'Tom Hughes',
    assessedDate: '2026-08-22',
    score: 1.6,
    riskBand: 'low-disease-activity',
    flagCount: 0
  },
  {
    id: 'BSD-2026-0002',
    patientIdentifier: 'SPA-5402',
    patientName: 'Ben Davies',
    assessedDate: '2026-08-22',
    score: 5.4,
    riskBand: 'active-disease-biologic-threshold',
    flagCount: 1
  },
  {
    id: 'BSD-2026-0003',
    patientIdentifier: 'SPA-5403',
    patientName: 'Carl Owen',
    assessedDate: '2026-08-22',
    score: 8.2,
    riskBand: 'severe-disease-activity',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'BSD-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr A. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'rheumatology'
      },
      identification: {
        patientIdentifier: 'SPA-5401'
      },
      basdai: {
        q1Fatigue: 2,
        q2SpinalPain: 2,
        q3PeripheralPain: 1,
        q4Enthesitis: 1,
        q5StiffnessSeverity: 2,
        q6StiffnessDuration: 2
      },
      note: {
        clinicalNotes: 'Well-controlled axial SpA with daily exercise.'
      }
    }
  },
  {
    id: 'BSD-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr A. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'rheumatology'
      },
      identification: {
        patientIdentifier: 'SPA-5401'
      },
      basdai: {
        q1Fatigue: 6,
        q2SpinalPain: 6,
        q3PeripheralPain: 4,
        q4Enthesitis: 5,
        q5StiffnessSeverity: 6,
        q6StiffnessDuration: 6
      },
      note: {
        clinicalNotes: 'Well-controlled axial SpA with daily exercise.'
      }
    }
  },
  {
    id: 'BSD-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr A. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'rheumatology'
      },
      identification: {
        patientIdentifier: 'SPA-5401'
      },
      basdai: {
        q1Fatigue: 8,
        q2SpinalPain: 9,
        q3PeripheralPain: 7,
        q4Enthesitis: 8,
        q5StiffnessSeverity: 9,
        q6StiffnessDuration: 9
      },
      note: {
        clinicalNotes: 'Well-controlled axial SpA with daily exercise.'
      }
    }
  }
];
