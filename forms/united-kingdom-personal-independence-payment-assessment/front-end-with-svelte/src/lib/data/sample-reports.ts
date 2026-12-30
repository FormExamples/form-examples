import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'PIP-2026-0001',
    patientIdentifier: 'PIP-6401',
    patientName: 'Owen Davies',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'below-award-threshold',
    flagCount: 0
  },
  {
    id: 'PIP-2026-0002',
    patientIdentifier: 'PIP-6402',
    patientName: 'Grace Reid',
    assessedDate: '2026-08-22',
    score: 16,
    riskBand: 'standard-award-indicated',
    flagCount: 0
  },
  {
    id: 'PIP-2026-0003',
    patientIdentifier: 'PIP-6403',
    patientName: 'Pauline Clark',
    assessedDate: '2026-08-22',
    score: 28,
    riskBand: 'enhanced-award-indicated',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'PIP-2026-0001',
    data: {
      context: {
        clinicianName: 'OT H. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'welfare-advice'
      },
      identification: {
        patientIdentifier: 'PIP-6401'
      },
      dailyLiving: {
        preparingFood: '0',
        takingNutrition: '0',
        managingTherapy: '0',
        washingBathing: '0',
        managingToilet: '0',
        dressingUndressing: '0',
        communicatingVerbally: '0',
        readingUnderstanding: '0',
        engagingFaceToFace: '0',
        budgetingDecisions: '0'
      },
      mobility: {
        planningFollowingJourneys: '0',
        movingAround: '0'
      },
      note: {
        clinicalNotes: 'Functional descriptor review using reliably/safely/repeatedly/timely test.'
      }
    }
  },
  {
    id: 'PIP-2026-0002',
    data: {
      context: {
        clinicianName: 'OT H. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'welfare-advice'
      },
      identification: {
        patientIdentifier: 'PIP-6401'
      },
      dailyLiving: {
        preparingFood: '2',
        takingNutrition: '0',
        managingTherapy: '2',
        washingBathing: '2',
        managingToilet: '0',
        dressingUndressing: '2',
        communicatingVerbally: '0',
        readingUnderstanding: '0',
        engagingFaceToFace: '0',
        budgetingDecisions: '0'
      },
      mobility: {
        planningFollowingJourneys: '0',
        movingAround: '8'
      },
      note: {
        clinicalNotes: 'Functional descriptor review using reliably/safely/repeatedly/timely test.'
      }
    }
  },
  {
    id: 'PIP-2026-0003',
    data: {
      context: {
        clinicianName: 'OT H. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'welfare-advice'
      },
      identification: {
        patientIdentifier: 'PIP-6401'
      },
      dailyLiving: {
        preparingFood: '4',
        takingNutrition: '0',
        managingTherapy: '0',
        washingBathing: '4',
        managingToilet: '4',
        dressingUndressing: '4',
        communicatingVerbally: '0',
        readingUnderstanding: '0',
        engagingFaceToFace: '0',
        budgetingDecisions: '0'
      },
      mobility: {
        planningFollowingJourneys: '0',
        movingAround: '12'
      },
      note: {
        clinicalNotes: 'Functional descriptor review using reliably/safely/repeatedly/timely test.'
      }
    }
  }
];
