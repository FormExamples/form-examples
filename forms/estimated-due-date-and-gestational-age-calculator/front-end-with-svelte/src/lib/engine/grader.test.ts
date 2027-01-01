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
  dating: {
    lmpDate: '',
    referenceDate: '',
    cycleLengthDays: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'first-trimester-9w',
    description: 'LMP 2026-06-20, ref 2026-08-22 -> 9w+0d first trimester.',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'antenatal-clinic'
      },
      identification: {
        patientIdentifier: 'MAT-9601'
      },
      dating: {
        lmpDate: '2026-06-20',
        referenceDate: '2026-08-22',
        cycleLengthDays: 28
      },
      note: {
        clinicalNotes: 'Booking appointment at 9 weeks.'
      }
    }
  },
  {
    name: 'second-trimester-20w',
    description: 'LMP 2026-04-04, ref 2026-08-22 -> 20w+0d anomaly scan window.',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'antenatal-clinic'
      },
      identification: {
        patientIdentifier: 'MAT-9601'
      },
      dating: {
        lmpDate: '2026-04-04',
        referenceDate: '2026-08-22',
        cycleLengthDays: 28
      },
      note: {
        clinicalNotes: 'Booking appointment at 9 weeks.'
      }
    }
  },
  {
    name: 'third-trimester-30w',
    description: 'LMP 2026-01-24, ref 2026-08-22 -> 30w+0d third trimester.',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'antenatal-clinic'
      },
      identification: {
        patientIdentifier: 'MAT-9601'
      },
      dating: {
        lmpDate: '2026-01-24',
        referenceDate: '2026-08-22',
        cycleLengthDays: 28
      },
      note: {
        clinicalNotes: 'Booking appointment at 9 weeks.'
      }
    }
  },
  {
    name: 'term-38w',
    description: 'LMP 2025-11-29, ref 2026-08-22 -> 38w+0d term.',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'antenatal-clinic'
      },
      identification: {
        patientIdentifier: 'MAT-9601'
      },
      dating: {
        lmpDate: '2025-11-29',
        referenceDate: '2026-08-22',
        cycleLengthDays: 28
      },
      note: {
        clinicalNotes: 'Booking appointment at 9 weeks.'
      }
    }
  },
  {
    name: 'post-term-41w',
    description: 'LMP 2025-11-08, ref 2026-08-22 -> 41w+0d post-term induction alert.',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'antenatal-clinic'
      },
      identification: {
        patientIdentifier: 'MAT-9601'
      },
      dating: {
        lmpDate: '2025-11-08',
        referenceDate: '2026-08-22',
        cycleLengthDays: 28
      },
      note: {
        clinicalNotes: 'Booking appointment at 9 weeks.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank dating fields \u2014 withheld gestational age.',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'antenatal-clinic'
      },
      identification: {
        patientIdentifier: 'MAT-9601'
      },
      dating: {
        lmpDate: '',
        referenceDate: '',
        cycleLengthDays: null
      },
      note: {
        clinicalNotes: 'Booking appointment at 9 weeks.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'first-trimester-9w': ['first-trimester', 9],
  'second-trimester-20w': ['second-trimester', 20],
  'third-trimester-30w': ['third-trimester', 30],
  'term-38w': ['term-pregnancy', 38],
  'post-term-41w': ['post-term-induction-review', 41],
  'incomplete-blank': ['', null]
};

describe("Estimated Due Date (Naegele's Rule) & Gestational Age Calculator scoring engine", () => {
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
      name: 'assessed-before-lmp',
      state: {
        context: {
          clinicianName: 'MW C. Patel',
          clinicianRole: 'other',
          assessedAt: '2026-08-22T10:00',
          careSetting: 'antenatal-clinic'
        },
        identification: {
          patientIdentifier: 'MAT-9601'
        },
        dating: {
          lmpDate: '2026-06-20',
          referenceDate: '2026-06-01',
          cycleLengthDays: 28
        },
        note: {
          clinicalNotes: 'Booking appointment at 9 weeks.'
        }
      },
      expect: {
        riskBand: '',
        score: null
      },
      flags: ['F-EDD-DATES-001'],
      noflags: []
    },
    {
      name: 'lmp-two-years-ago',
      state: {
        context: {
          clinicianName: 'MW C. Patel',
          clinicianRole: 'other',
          assessedAt: '2026-08-22T10:00',
          careSetting: 'antenatal-clinic'
        },
        identification: {
          patientIdentifier: 'MAT-9601'
        },
        dating: {
          lmpDate: '2024-06-20',
          referenceDate: '2026-08-22',
          cycleLengthDays: 28
        },
        note: {
          clinicalNotes: 'Booking appointment at 9 weeks.'
        }
      },
      expect: {
        riskBand: '',
        score: null
      },
      flags: ['F-EDD-DATES-001'],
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
