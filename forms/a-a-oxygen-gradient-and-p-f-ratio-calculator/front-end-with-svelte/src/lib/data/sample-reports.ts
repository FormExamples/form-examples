import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'GAS-2026-0001',
    patientIdentifier: 'GAS-7701',
    patientName: 'David Moore',
    assessedDate: '2026-08-22',
    score: 438,
    riskBand: 'normal-oxygenation',
    flagCount: 0
  },
  {
    id: 'GAS-2026-0002',
    patientIdentifier: 'GAS-7702',
    patientName: 'Carol Reid',
    assessedDate: '2026-08-22',
    score: 160,
    riskBand: 'moderate-hypoxaemia-ards',
    flagCount: 1
  },
  {
    id: 'GAS-2026-0003',
    patientIdentifier: 'GAS-7703',
    patientName: 'Frank Bell',
    assessedDate: '2026-08-22',
    score: 78,
    riskBand: 'severe-hypoxaemia-ards',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'GAS-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr P. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'GAS-7701'
      },
      gas: {
        ageYears: 40,
        fio2Percent: 21,
        pao2MmHg: 92,
        paco2MmHg: 40
      },
      note: {
        clinicalNotes: 'Normal room-air ABG.'
      }
    }
  },
  {
    id: 'GAS-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr P. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'GAS-7701'
      },
      gas: {
        ageYears: 55,
        fio2Percent: 40,
        pao2MmHg: 100,
        paco2MmHg: 38
      },
      note: {
        clinicalNotes: 'Normal room-air ABG.'
      }
    }
  },
  {
    id: 'GAS-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr P. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'GAS-7701'
      },
      gas: {
        ageYears: 62,
        fio2Percent: 50,
        pao2MmHg: 80,
        paco2MmHg: 42
      },
      note: {
        clinicalNotes: 'Normal room-air ABG.'
      }
    }
  }
];
