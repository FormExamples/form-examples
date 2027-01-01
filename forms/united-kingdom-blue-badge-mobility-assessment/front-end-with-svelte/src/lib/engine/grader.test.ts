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
  bb: {
    automaticEligibility: '',
    walkingDifficulty: '',
    nonVisibleDisability: '',
    enduringThreeYears: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'eligible-automatic',
    description: 'Meets automatic statutory PIP eligibility -> Eligible.',
    state: {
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
    name: 'eligible-physical-walking',
    description: 'Enduring very considerable walking difficulty -> Eligible.',
    state: {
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
    name: 'ima-needed-hidden-temp',
    description:
      'Non-visible disability distress with <3 year prognosis -> Expert IMA needed + hidden-disability flag.',
    state: {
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
  },
  {
    name: 'not-meeting-mild',
    description: 'Mild discomfort only -> Does not meet statutory criteria.',
    state: {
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
        walkingDifficulty: 'mild-discomfort',
        nonVisibleDisability: 'no',
        enduringThreeYears: 'no'
      },
      note: {
        clinicalNotes: 'Awarded 10 points PIP Moving Around \u2014 automatic eligibility.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank Blue Badge form \u2014 withheld eligibility decision.',
    state: {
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
        automaticEligibility: '',
        walkingDifficulty: '',
        nonVisibleDisability: '',
        enduringThreeYears: ''
      },
      note: {
        clinicalNotes: 'Awarded 10 points PIP Moving Around \u2014 automatic eligibility.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'eligible-automatic': ['eligible-for-blue-badge', 7],
  'eligible-physical-walking': ['eligible-for-blue-badge', 6],
  'ima-needed-hidden-temp': ['expert-mobility-assessment-needed', 5],
  'not-meeting-mild': ['does-not-meet-criteria', 1],
  'incomplete-blank': ['', null]
};

describe('UK Blue Badge Mobility & Hidden-Disability Assessment scoring engine', () => {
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

describe('audit 2026-12-31 cases', () => {
  const cases = [
    {
      name: 'not-enduring-walking',
      state: {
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
          enduringThreeYears: 'no'
        },
        note: {
          clinicalNotes: 'Awarded 10 points PIP Moving Around \u2014 automatic eligibility.'
        }
      },
      expect: {
        riskBand: 'expert-mobility-assessment-needed'
      },
      flags: ['F-BB-END-001'],
      noflags: []
    }
  ];

  it.each(cases)('$name', ({ state, expect: wanted, flags, noflags }) => {
    const result = calculateGrade(state as never) as unknown as Record<string, unknown>;
    const raised = (result.flaggedIssues ?? result.flags ?? []) as {
      id?: string;
      flagId?: string;
    }[];
    const ids = raised.map((f) => f.id ?? f.flagId);
    expect(result).toMatchObject(wanted);
    for (const id of flags) expect(ids).toContain(id);
    for (const id of noflags) expect(ids).not.toContain(id);
  });
});
