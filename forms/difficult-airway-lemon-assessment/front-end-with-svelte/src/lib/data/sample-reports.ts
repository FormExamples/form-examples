import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'LEM-2026-0001',
    patientIdentifier: 'AIR-3501',
    patientName: 'Sarah Watts',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-difficult-airway-risk',
    flagCount: 0
  },
  {
    id: 'LEM-2026-0002',
    patientIdentifier: 'AIR-3502',
    patientName: 'Derek Long',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'moderate-difficult-airway-risk',
    flagCount: 0
  },
  {
    id: 'LEM-2026-0003',
    patientIdentifier: 'AIR-3503',
    patientName: 'Pauline Gray',
    assessedDate: '2026-08-22',
    score: 10,
    riskBand: 'high-difficult-airway-risk',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'LEM-2026-0001',
    data: {
      context: {
        clinicianName: "Dr C. O'Neill",
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'AIR-3501'
      },
      airway: {
        lookExternally: 'none',
        evaluate332: 'all-normal',
        mallampatiClass: 'class-1',
        obstructionObesity: 'none',
        neckMobility: 'normal'
      },
      note: {
        clinicalNotes: 'Uncomplicated pre-intubation airway exam.'
      }
    }
  },
  {
    id: 'LEM-2026-0002',
    data: {
      context: {
        clinicianName: "Dr C. O'Neill",
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'AIR-3501'
      },
      airway: {
        lookExternally: 'one-feature',
        evaluate332: 'one-abnormal',
        mallampatiClass: 'class-3',
        obstructionObesity: 'none',
        neckMobility: 'normal'
      },
      note: {
        clinicalNotes: 'Uncomplicated pre-intubation airway exam.'
      }
    }
  },
  {
    id: 'LEM-2026-0003',
    data: {
      context: {
        clinicianName: "Dr C. O'Neill",
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'AIR-3501'
      },
      airway: {
        lookExternally: 'none',
        evaluate332: 'two-abnormal',
        mallampatiClass: 'class-2',
        obstructionObesity: 'obesity-only',
        neckMobility: 'restricted'
      },
      note: {
        clinicalNotes: 'Uncomplicated pre-intubation airway exam.'
      }
    }
  }
];
