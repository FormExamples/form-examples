import { describe, expect, it } from 'vitest';
import { calculateGrade } from './grader.js';

const blankState = {
  context: {
    clinicianName: '',
    clinicianRole: '',
    assessedAt: '',
    careSetting: ''
  },
  identification: {
    patientIdentifier: ''
  },
  dailyLiving: {
    preparingFood: '',
    takingNutrition: '',
    managingTherapy: '',
    washingBathing: '',
    managingToilet: '',
    dressingUndressing: '',
    communicatingVerbally: '',
    readingUnderstanding: '',
    engagingFaceToFace: '',
    budgetingDecisions: ''
  },
  mobility: {
    planningFollowingJourneys: '',
    movingAround: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'below-threshold-0',
    description: 'Independent across all 12 activities \u2014 0 points.',
    state: {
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
    name: 'standard-both-16',
    description: '8 pts Daily Living + 8 pts Mobility \u2014 Standard rate on both components.',
    state: {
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
    name: 'enhanced-both-28',
    description:
      '16 pts Daily Living + 12 pts Mobility \u2014 Enhanced rate on both with Motability/Blue Badge passport flag.',
    state: {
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
  },
  {
    name: 'incomplete-blank',
    description: 'All 12 PIP activities blank \u2014 withheld below-threshold classification.',
    state: {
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
        preparingFood: '',
        takingNutrition: '',
        managingTherapy: '',
        washingBathing: '',
        managingToilet: '',
        dressingUndressing: '',
        communicatingVerbally: '',
        readingUnderstanding: '',
        engagingFaceToFace: '',
        budgetingDecisions: ''
      },
      mobility: {
        planningFollowingJourneys: '',
        movingAround: ''
      },
      note: {
        clinicalNotes: 'Functional descriptor review using reliably/safely/repeatedly/timely test.'
      }
    }
  }
];

describe('United Kingdom Personal Independence Payment (PIP2) Assessment scoring engine', () => {
  it('withholds reassuring classification on a blank assessment', () => {
    const result = calculateGrade(blankState as never);
    expect(result.complete).toBe(false);
    expect(result.provisional).toBe(true);
    expect(result.missingItems.length).toBeGreaterThan(0);
    expect((result.flaggedIssues ?? []).some((f) => f.category === 'incomplete-assessment')).toBe(
      true
    );
  });

  for (const persona of personas) {
    it(`grades persona: ${persona.name}`, () => {
      const result = calculateGrade(persona.state as never);
      expect(result.riskBand).toBeDefined();
      expect(Array.isArray(result.firedRules)).toBe(true);
      expect(Array.isArray(result.flaggedIssues)).toBe(true);
    });
  }
});
