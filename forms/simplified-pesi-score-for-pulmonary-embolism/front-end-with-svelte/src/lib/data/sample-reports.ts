import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'SPE-2026-0001',
    patientIdentifier: 'PE-9301',
    patientName: 'Grace Lee',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-risk',
    flagCount: 0
  },
  {
    id: 'SPE-2026-0002',
    patientIdentifier: 'PE-9302',
    patientName: 'Victor Morris',
    assessedDate: '2026-08-22',
    score: 4,
    riskBand: 'high-risk',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'SPE-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T18:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'PE-9301'
      },
      spesi: {
        ageOver80: 'no',
        historyOfCancer: 'no',
        chronicCardiopulmonaryDisease: 'no',
        heartRate110OrMore: 'no',
        systolicBpUnder100: 'no',
        spo2Under90: 'no'
      },
      note: {
        clinicalNotes: 'Confirmed subsegmental PE on CTPA, stable on room air.'
      }
    }
  },
  {
    id: 'SPE-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T18:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'PE-9301'
      },
      spesi: {
        ageOver80: 'yes',
        historyOfCancer: 'yes',
        chronicCardiopulmonaryDisease: 'yes',
        heartRate110OrMore: 'yes',
        systolicBpUnder100: 'yes',
        spo2Under90: 'yes'
      },
      note: {
        clinicalNotes: 'Confirmed subsegmental PE on CTPA, stable on room air.'
      }
    }
  }
];
