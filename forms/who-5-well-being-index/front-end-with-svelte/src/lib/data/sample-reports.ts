import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'WHO-2026-0001',
    patientIdentifier: 'MH-3401',
    patientName: 'Claire Stone',
    assessedDate: '2026-08-22',
    score: 100,
    riskBand: 'good-wellbeing',
    flagCount: 0
  },
  {
    id: 'WHO-2026-0002',
    patientIdentifier: 'MH-3402',
    patientName: 'Paul Reid',
    assessedDate: '2026-08-22',
    score: 40,
    riskBand: 'reduced-wellbeing-screen',
    flagCount: 1
  },
  {
    id: 'WHO-2026-0003',
    patientIdentifier: 'MH-3403',
    patientName: 'Maya Khan',
    assessedDate: '2026-08-22',
    score: 20,
    riskBand: 'likely-depression-screen',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'WHO-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr L. Young',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-3401'
      },
      who5: {
        cheerfulGoodSpirits: '5',
        calmRelaxed: '5',
        activeVigorous: '5',
        wokeFreshRested: '5',
        dailyLifeInteresting: '5'
      },
      note: {
        clinicalNotes: 'Positive mood and energy.'
      }
    }
  },
  {
    id: 'WHO-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr L. Young',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-3401'
      },
      who5: {
        cheerfulGoodSpirits: '4',
        calmRelaxed: '4',
        activeVigorous: '4',
        wokeFreshRested: '4',
        dailyLifeInteresting: '4'
      },
      note: {
        clinicalNotes: 'Positive mood and energy.'
      }
    }
  },
  {
    id: 'WHO-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr L. Young',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-3401'
      },
      who5: {
        cheerfulGoodSpirits: '3',
        calmRelaxed: '3',
        activeVigorous: '3',
        wokeFreshRested: '3',
        dailyLifeInteresting: '3'
      },
      note: {
        clinicalNotes: 'Positive mood and energy.'
      }
    }
  }
];
