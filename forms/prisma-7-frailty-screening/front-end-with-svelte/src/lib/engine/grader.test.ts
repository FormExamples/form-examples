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
  p7: {
    ageOver85: '',
    maleSex: '',
    healthLimitsActivities: '',
    needRegularHelp: '',
    healthRequiresStayingHome: '',
    canCountOnSomeone: '',
    usesMobilityAid: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'negative-0',
    description: 'PRISMA-7 0 \u2014 robust older adult.',
    state: {
      context: {
        clinicianName: 'RN E. Ward',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'FRA-5001'
      },
      p7: {
        ageOver85: 'no',
        maleSex: 'no',
        healthLimitsActivities: 'no',
        needRegularHelp: 'no',
        healthRequiresStayingHome: 'no',
        canCountOnSomeone: 'yes',
        usesMobilityAid: 'no'
      },
      note: {
        clinicalNotes: 'Active independent 74-year-old.'
      }
    }
  },
  {
    name: 'positive-frailty-3',
    description: 'PRISMA-7 3 \u2014 age >85, health limits activities, uses mobility aid.',
    state: {
      context: {
        clinicianName: 'RN E. Ward',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'FRA-5001'
      },
      p7: {
        ageOver85: 'yes',
        maleSex: 'no',
        healthLimitsActivities: 'yes',
        needRegularHelp: 'no',
        healthRequiresStayingHome: 'no',
        canCountOnSomeone: 'yes',
        usesMobilityAid: 'yes'
      },
      note: {
        clinicalNotes: 'Active independent 74-year-old.'
      }
    }
  },
  {
    name: 'high-frailty-isolated-7',
    description: 'PRISMA-7 7 \u2014 high frailty with social isolation risk.',
    state: {
      context: {
        clinicianName: 'RN E. Ward',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'FRA-5001'
      },
      p7: {
        ageOver85: 'yes',
        maleSex: 'yes',
        healthLimitsActivities: 'yes',
        needRegularHelp: 'yes',
        healthRequiresStayingHome: 'yes',
        canCountOnSomeone: 'no',
        usesMobilityAid: 'yes'
      },
      note: {
        clinicalNotes: 'Active independent 74-year-old.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank PRISMA-7 \u2014 withheld negative clearance.',
    state: {
      context: {
        clinicianName: 'RN E. Ward',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'FRA-5001'
      },
      p7: {
        ageOver85: '',
        maleSex: '',
        healthLimitsActivities: '',
        needRegularHelp: '',
        healthRequiresStayingHome: '',
        canCountOnSomeone: '',
        usesMobilityAid: ''
      },
      note: {
        clinicalNotes: 'Active independent 74-year-old.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'negative-0': ['negative-frailty-screen', 0],
  'positive-frailty-3': ['positive-frailty-screen', 3],
  'high-frailty-isolated-7': ['high-frailty-cga-urgent', 7],
  'incomplete-blank': ['', null]
};

describe('PRISMA-7 Frailty Screening Tool scoring engine', () => {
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
