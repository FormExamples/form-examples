import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'BBG-2026-0001',
    patientIdentifier: 'BB-6801',
    patientName: 'Graham Stone',
    assessedDate: '2026-08-22',
    score: 7,
    riskBand: 'eligible-for-blue-badge',
    flagCount: 0
  },
  {
    id: 'BBG-2026-0002',
    patientIdentifier: 'BB-6802',
    patientName: 'Fiona Reed',
    assessedDate: '2026-08-22',
    score: 5,
    riskBand: 'expert-mobility-assessment-needed',
    flagCount: 1
  },
  {
    id: 'BBG-2026-0003',
    patientIdentifier: 'BB-6803',
    patientName: 'Alan Price',
    assessedDate: '2026-08-22',
    score: 1,
    riskBand: 'does-not-meet-criteria',
    flagCount: 0
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'BBG-2026-0001',
    data: {
      context: {
        clinicianName: 'OT R. Bennett',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T16:00',
        careSetting: 'local-authority'
      },
      identification: {
        patientIdentifier: 'BB-6801'
      },
      bb: {
        automaticEligibility: 'yes',
        walkingDifficulty: 'none',
        nonVisibleDisability: 'no',
        enduringThreeYears: 'yes'
      },
      note: {
        clinicalNotes: 'Awarded 10 points PIP Moving Around \u2014 automatic eligibility.'
      }
    }
  },
  {
    id: 'BBG-2026-0002',
    data: {
      context: {
        clinicianName: 'OT R. Bennett',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T16:00',
        careSetting: 'local-authority'
      },
      identification: {
        patientIdentifier: 'BB-6801'
      },
      bb: {
        automaticEligibility: 'no',
        walkingDifficulty: 'considerable-difficulty-or-unable',
        nonVisibleDisability: 'no',
        enduringThreeYears: 'yes'
      },
      note: {
        clinicalNotes: 'Awarded 10 points PIP Moving Around \u2014 automatic eligibility.'
      }
    }
  },
  {
    id: 'BBG-2026-0003',
    data: {
      context: {
        clinicianName: 'OT R. Bennett',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T16:00',
        careSetting: 'local-authority'
      },
      identification: {
        patientIdentifier: 'BB-6801'
      },
      bb: {
        automaticEligibility: 'no',
        walkingDifficulty: 'none',
        nonVisibleDisability: 'yes',
        enduringThreeYears: 'no'
      },
      note: {
        clinicalNotes: 'Awarded 10 points PIP Moving Around \u2014 automatic eligibility.'
      }
    }
  }
];
