import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'ALD-2026-0001',
    patientIdentifier: 'PAC-3401',
    patientName: 'Chloe Morgan',
    assessedDate: '2026-08-22',
    score: 10,
    riskBand: 'ready-for-pacu-discharge',
    flagCount: 0
  },
  {
    id: 'ALD-2026-0002',
    patientIdentifier: 'PAC-3402',
    patientName: 'Ian Foster',
    assessedDate: '2026-08-22',
    score: 8,
    riskBand: 'continue-pacu-monitoring',
    flagCount: 0
  },
  {
    id: 'ALD-2026-0003',
    patientIdentifier: 'PAC-3403',
    patientName: 'Joan Reed',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'urgent-anaesthetic-review',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'ALD-2026-0001',
    data: {
      context: {
        clinicianName: 'RN H. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'pacu'
      },
      identification: {
        patientIdentifier: 'PAC-3401'
      },
      rec: {
        activity: '2',
        respiration: '2',
        circulation: '2',
        consciousness: '2',
        oxygenSaturation: '2'
      },
      note: {
        clinicalNotes: 'Pain 2/10, no PONV, SpO2 98% on room air.'
      }
    }
  },
  {
    id: 'ALD-2026-0002',
    data: {
      context: {
        clinicianName: 'RN H. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'pacu'
      },
      identification: {
        patientIdentifier: 'PAC-3401'
      },
      rec: {
        activity: '2',
        respiration: '2',
        circulation: '2',
        consciousness: '1',
        oxygenSaturation: '1'
      },
      note: {
        clinicalNotes: 'Pain 2/10, no PONV, SpO2 98% on room air.'
      }
    }
  },
  {
    id: 'ALD-2026-0003',
    data: {
      context: {
        clinicianName: 'RN H. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'pacu'
      },
      identification: {
        patientIdentifier: 'PAC-3401'
      },
      rec: {
        activity: '0',
        respiration: '0',
        circulation: '0',
        consciousness: '0',
        oxygenSaturation: '0'
      },
      note: {
        clinicalNotes: 'Pain 2/10, no PONV, SpO2 98% on room air.'
      }
    }
  }
];
