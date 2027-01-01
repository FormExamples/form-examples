import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'ABP-2026-0001',
    patientIdentifier: 'VAS-8001',
    patientName: 'Betty Ford',
    assessedDate: '2026-08-22',
    score: 1.05,
    riskBand: 'normal-abpi',
    flagCount: 0
  },
  {
    id: 'ABP-2026-0002',
    patientIdentifier: 'VAS-8002',
    patientName: 'Frank Moss',
    assessedDate: '2026-08-22',
    score: 0.72,
    riskBand: 'mild-moderate-pad',
    flagCount: 0
  },
  {
    id: 'ABP-2026-0003',
    patientIdentifier: 'VAS-8003',
    patientName: 'George Hill',
    assessedDate: '2026-08-22',
    score: 1.46,
    riskBand: 'non-compressible-calcified',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'ABP-2026-0001',
    data: {
      context: {
        clinicianName: 'RN E. Ward',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'vascular-clinic'
      },
      identification: {
        patientIdentifier: 'VAS-8001'
      },
      doppler: {
        leftBrachialMmHg: 130,
        rightBrachialMmHg: 126,
        highestAnkleMmHg: 136
      },
      note: {
        clinicalNotes: 'Triphasic pedal signals, venous leg ulcer safe for compression.'
      }
    }
  },
  {
    id: 'ABP-2026-0002',
    data: {
      context: {
        clinicianName: 'RN E. Ward',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'vascular-clinic'
      },
      identification: {
        patientIdentifier: 'VAS-8001'
      },
      doppler: {
        leftBrachialMmHg: 140,
        rightBrachialMmHg: 136,
        highestAnkleMmHg: 100
      },
      note: {
        clinicalNotes: 'Triphasic pedal signals, venous leg ulcer safe for compression.'
      }
    }
  },
  {
    id: 'ABP-2026-0003',
    data: {
      context: {
        clinicianName: 'RN E. Ward',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'vascular-clinic'
      },
      identification: {
        patientIdentifier: 'VAS-8001'
      },
      doppler: {
        leftBrachialMmHg: 150,
        rightBrachialMmHg: 144,
        highestAnkleMmHg: 60
      },
      note: {
        clinicalNotes: 'Triphasic pedal signals, venous leg ulcer safe for compression.'
      }
    }
  }
];
