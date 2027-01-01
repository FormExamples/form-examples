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
  gds: {
    q1Satisfied: '',
    q2DroppedActivities: '',
    q3LifeEmpty: '',
    q4OftenBored: '',
    q5GoodSpirits: '',
    q6AfraidBad: '',
    q7FeelHappy: '',
    q8FeelHelpless: '',
    q9StayHome: '',
    q10MemoryProblems: '',
    q11WonderfulAlive: '',
    q12FeelWorthless: '',
    q13FullOfEnergy: '',
    q14Hopeless: '',
    q15OthersBetterOff: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'normal-0',
    description: 'GDS-15 0 \u2014 normal older-adult mood.',
    state: {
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
    name: 'mild-6',
    description: 'GDS-15 6 \u2014 mild depression suggested.',
    state: {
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
    name: 'moderate-10',
    description: 'GDS-15 10 \u2014 moderate depression.',
    state: {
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
  },
  {
    name: 'severe-15',
    description: 'GDS-15 15 \u2014 severe depression with hopelessness/worthlessness flag.',
    state: {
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
        q11WonderfulAlive: 'no',
        q12FeelWorthless: 'yes',
        q13FullOfEnergy: 'no',
        q14Hopeless: 'yes',
        q15OthersBetterOff: 'yes'
      },
      note: {
        clinicalNotes: 'Good mood and social engagement.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank GDS-15 \u2014 withheld normal clearance.',
    state: {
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
        q1Satisfied: '',
        q2DroppedActivities: '',
        q3LifeEmpty: '',
        q4OftenBored: '',
        q5GoodSpirits: '',
        q6AfraidBad: '',
        q7FeelHappy: '',
        q8FeelHelpless: '',
        q9StayHome: '',
        q10MemoryProblems: '',
        q11WonderfulAlive: '',
        q12FeelWorthless: '',
        q13FullOfEnergy: '',
        q14Hopeless: '',
        q15OthersBetterOff: ''
      },
      note: {
        clinicalNotes: 'Good mood and social engagement.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'normal-0': ['normal-mood', 0],
  'mild-6': ['mild-depression-likely', 6],
  'moderate-10': ['moderate-depression-likely', 10],
  'severe-15': ['severe-depression-likely', 15],
  'incomplete-blank': ['', null]
};

describe('Geriatric Depression Scale — Short Form (GDS-15) scoring engine', () => {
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
      expect([result.riskBand, result.score]).toEqual(expected[persona.name]);
      expect(Array.isArray(result.firedRules)).toBe(true);
      expect(Array.isArray(result.flaggedIssues)).toBe(true);
    });
  }
});
