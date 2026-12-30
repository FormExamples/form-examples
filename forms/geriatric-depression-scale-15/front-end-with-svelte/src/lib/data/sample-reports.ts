import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'GDS-2026-0001',
    patientIdentifier: 'GER-4901',
    patientName: 'Betty Moore',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'normal-mood',
    flagCount: 0
  },
  {
    id: 'GDS-2026-0002',
    patientIdentifier: 'GER-4902',
    patientName: 'Harold King',
    assessedDate: '2026-08-22',
    score: 6,
    riskBand: 'mild-depression-likely',
    flagCount: 0
  },
  {
    id: 'GDS-2026-0003',
    patientIdentifier: 'GER-4903',
    patientName: 'Doris Hall',
    assessedDate: '2026-08-22',
    score: 15,
    riskBand: 'severe-depression-likely',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'GDS-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr M. Kelly',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'geriatrics'
      },
      identification: {
        patientIdentifier: 'GER-4901'
      },
      gds: {
        q1Satisfied: 'yes',
        q2DroppedActivities: 'no',
        q3LifeEmpty: 'no',
        q4OftenBored: 'no',
        q5GoodSpirits: 'yes',
        q6AfraidBad: 'no',
        q7FeelHappy: 'yes',
        q8FeelHelpless: 'no',
        q9StayHome: 'no',
        q10MemoryProblems: 'no',
        q11WonderfulAlive: 'yes',
        q12FeelWorthless: 'no',
        q13FullOfEnergy: 'yes',
        q14Hopeless: 'no',
        q15OthersBetterOff: 'no'
      },
      note: {
        clinicalNotes: 'Good mood and social engagement.'
      }
    }
  },
  {
    id: 'GDS-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr M. Kelly',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'geriatrics'
      },
      identification: {
        patientIdentifier: 'GER-4901'
      },
      gds: {
        q1Satisfied: 'no',
        q2DroppedActivities: 'yes',
        q3LifeEmpty: 'yes',
        q4OftenBored: 'yes',
        q5GoodSpirits: 'no',
        q6AfraidBad: 'yes',
        q7FeelHappy: 'yes',
        q8FeelHelpless: 'no',
        q9StayHome: 'no',
        q10MemoryProblems: 'no',
        q11WonderfulAlive: 'yes',
        q12FeelWorthless: 'no',
        q13FullOfEnergy: 'yes',
        q14Hopeless: 'no',
        q15OthersBetterOff: 'no'
      },
      note: {
        clinicalNotes: 'Good mood and social engagement.'
      }
    }
  },
  {
    id: 'GDS-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr M. Kelly',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'geriatrics'
      },
      identification: {
        patientIdentifier: 'GER-4901'
      },
      gds: {
        q1Satisfied: 'no',
        q2DroppedActivities: 'yes',
        q3LifeEmpty: 'yes',
        q4OftenBored: 'yes',
        q5GoodSpirits: 'no',
        q6AfraidBad: 'yes',
        q7FeelHappy: 'no',
        q8FeelHelpless: 'yes',
        q9StayHome: 'yes',
        q10MemoryProblems: 'yes',
        q11WonderfulAlive: 'yes',
        q12FeelWorthless: 'no',
        q13FullOfEnergy: 'yes',
        q14Hopeless: 'no',
        q15OthersBetterOff: 'no'
      },
      note: {
        clinicalNotes: 'Good mood and social engagement.'
      }
    }
  }
];
