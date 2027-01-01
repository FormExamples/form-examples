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
  phq: {
    q1Anhedonia: '',
    q2DepressedMood: '',
    q3Sleep: '',
    q4Fatigue: '',
    q5Appetite: '',
    q6Guilt: '',
    q7Concentration: '',
    q8Psychomotor: '',
    q9SelfHarm: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'minimal-0',
    description: 'PHQ-9 0 \u2014 minimal symptoms.',
    state: {
      context: {
        clinicianName: 'Dr R. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-4501'
      },
      phq: {
        q1Anhedonia: '0',
        q2DepressedMood: '0',
        q3Sleep: '0',
        q4Fatigue: '0',
        q5Appetite: '0',
        q6Guilt: '0',
        q7Concentration: '0',
        q8Psychomotor: '0',
        q9SelfHarm: '0'
      },
      note: {
        clinicalNotes: 'Routine mood screen.'
      }
    }
  },
  {
    name: 'mild-9',
    description: 'PHQ-9 9 \u2014 mild depression (Item 9 = 1 triggers safety alert).',
    state: {
      context: {
        clinicianName: 'Dr R. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-4501'
      },
      phq: {
        q1Anhedonia: '1',
        q2DepressedMood: '1',
        q3Sleep: '1',
        q4Fatigue: '1',
        q5Appetite: '1',
        q6Guilt: '1',
        q7Concentration: '1',
        q8Psychomotor: '1',
        q9SelfHarm: '1'
      },
      note: {
        clinicalNotes: 'Routine mood screen.'
      }
    }
  },
  {
    name: 'moderate-11',
    description: 'PHQ-9 11 \u2014 moderate depression.',
    state: {
      context: {
        clinicianName: 'Dr R. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-4501'
      },
      phq: {
        q1Anhedonia: '2',
        q2DepressedMood: '2',
        q3Sleep: '1',
        q4Fatigue: '1',
        q5Appetite: '1',
        q6Guilt: '1',
        q7Concentration: '1',
        q8Psychomotor: '1',
        q9SelfHarm: '1'
      },
      note: {
        clinicalNotes: 'Routine mood screen.'
      }
    }
  },
  {
    name: 'moderately-severe-18',
    description: 'PHQ-9 18 \u2014 moderately severe depression.',
    state: {
      context: {
        clinicianName: 'Dr R. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-4501'
      },
      phq: {
        q1Anhedonia: '2',
        q2DepressedMood: '2',
        q3Sleep: '2',
        q4Fatigue: '2',
        q5Appetite: '2',
        q6Guilt: '2',
        q7Concentration: '2',
        q8Psychomotor: '2',
        q9SelfHarm: '2'
      },
      note: {
        clinicalNotes: 'Routine mood screen.'
      }
    }
  },
  {
    name: 'severe-27',
    description: 'PHQ-9 27 \u2014 severe depression with Item 9 alert.',
    state: {
      context: {
        clinicianName: 'Dr R. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-4501'
      },
      phq: {
        q1Anhedonia: '3',
        q2DepressedMood: '3',
        q3Sleep: '3',
        q4Fatigue: '3',
        q5Appetite: '3',
        q6Guilt: '3',
        q7Concentration: '3',
        q8Psychomotor: '3',
        q9SelfHarm: '3'
      },
      note: {
        clinicalNotes: 'Routine mood screen.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank PHQ-9 \u2014 withheld minimal clearance.',
    state: {
      context: {
        clinicianName: 'Dr R. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-4501'
      },
      phq: {
        q1Anhedonia: '',
        q2DepressedMood: '',
        q3Sleep: '',
        q4Fatigue: '',
        q5Appetite: '',
        q6Guilt: '',
        q7Concentration: '',
        q8Psychomotor: '',
        q9SelfHarm: ''
      },
      note: {
        clinicalNotes: 'Routine mood screen.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'minimal-0': ['minimal-depression', 0],
  'mild-9': ['', 9],
  'moderate-11': ['moderate-depression', 11],
  'moderately-severe-18': ['moderately-severe-depression', 18],
  'severe-27': ['severe-depression', 27],
  'incomplete-blank': ['', null]
};

describe('PHQ-9 Patient Health Questionnaire (Depression Severity) scoring engine', () => {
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
      name: 'item9-only',
      state: {
        context: {
          clinicianName: 'Dr R. Chen',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T10:00',
          careSetting: 'primary-care'
        },
        identification: {
          patientIdentifier: 'MH-4501'
        },
        phq: {
          q1Anhedonia: '0',
          q2DepressedMood: '0',
          q3Sleep: '0',
          q4Fatigue: '0',
          q5Appetite: '0',
          q6Guilt: '0',
          q7Concentration: '0',
          q8Psychomotor: '0',
          q9SelfHarm: '3'
        },
        note: {
          clinicalNotes: 'Routine mood screen.'
        }
      },
      expect: {
        riskBand: ''
      },
      flags: ['F-PHQ9-Q9-001'],
      noflags: []
    },
    {
      name: 'two-items-only',
      state: {
        context: {
          clinicianName: 'Dr R. Chen',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T10:00',
          careSetting: 'primary-care'
        },
        identification: {
          patientIdentifier: 'MH-4501'
        },
        phq: {
          q1Anhedonia: '3',
          q2DepressedMood: '3',
          q3Sleep: '',
          q4Fatigue: '',
          q5Appetite: '',
          q6Guilt: '',
          q7Concentration: '',
          q8Psychomotor: '',
          q9SelfHarm: ''
        },
        note: {
          clinicalNotes: 'Routine mood screen.'
        }
      },
      expect: {
        riskBand: '',
        complete: false
      },
      flags: [],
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
