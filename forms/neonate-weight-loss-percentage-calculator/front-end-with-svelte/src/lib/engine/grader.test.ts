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
  neonate: {
    birthWeightGrams: null,
    currentWeightGrams: null,
    postnatalAgeDays: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'expected-4-4',
    description: '3400 g -> 3250 g on Day 4 (-4.4%, expected).',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'postnatal-ward'
      },
      identification: {
        patientIdentifier: 'NEO-9901'
      },
      neonate: {
        birthWeightGrams: 3400,
        currentWeightGrams: 3250,
        postnatalAgeDays: 4
      },
      note: {
        clinicalNotes: 'Day 4 routine postnatal weigh; feeding well.'
      }
    }
  },
  {
    name: 'gained-above-birth',
    description: '3400 g -> 3520 g on Day 14 (+3.5% gained).',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'postnatal-ward'
      },
      identification: {
        patientIdentifier: 'NEO-9901'
      },
      neonate: {
        birthWeightGrams: 3400,
        currentWeightGrams: 3520,
        postnatalAgeDays: 14
      },
      note: {
        clinicalNotes: 'Day 4 routine postnatal weigh; feeding well.'
      }
    }
  },
  {
    name: 'borderline-8-2',
    description: '3400 g -> 3120 g on Day 5 (-8.2%, proactive feeding review).',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'postnatal-ward'
      },
      identification: {
        patientIdentifier: 'NEO-9901'
      },
      neonate: {
        birthWeightGrams: 3400,
        currentWeightGrams: 3120,
        postnatalAgeDays: 5
      },
      note: {
        clinicalNotes: 'Day 4 routine postnatal weigh; feeding well.'
      }
    }
  },
  {
    name: 'significant-10-6',
    description: '3400 g -> 3040 g on Day 5 (-10.6%, NICE NG75 urgent alert).',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'postnatal-ward'
      },
      identification: {
        patientIdentifier: 'NEO-9901'
      },
      neonate: {
        birthWeightGrams: 3400,
        currentWeightGrams: 3040,
        postnatalAgeDays: 5
      },
      note: {
        clinicalNotes: 'Day 4 routine postnatal weigh; feeding well.'
      }
    }
  },
  {
    name: 'critical-13-5',
    description: '3400 g -> 2940 g on Day 6 (-13.5%, same-day admission).',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'postnatal-ward'
      },
      identification: {
        patientIdentifier: 'NEO-9901'
      },
      neonate: {
        birthWeightGrams: 3400,
        currentWeightGrams: 2940,
        postnatalAgeDays: 6
      },
      note: {
        clinicalNotes: 'Day 4 routine postnatal weigh; feeding well.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank neonatal weights \u2014 withheld expected clearance.',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'postnatal-ward'
      },
      identification: {
        patientIdentifier: 'NEO-9901'
      },
      neonate: {
        birthWeightGrams: null,
        currentWeightGrams: null,
        postnatalAgeDays: null
      },
      note: {
        clinicalNotes: 'Day 4 routine postnatal weigh; feeding well.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'expected-4-4': ['expected-physiological-range', 4.4],
  'gained-above-birth': ['expected-physiological-range', -3.5],
  'borderline-8-2': ['borderline-feeding-review-7-to-9-9', 8.2],
  'significant-10-6': ['significant-weight-loss-10-to-11-9', 10.6],
  'critical-13-5': ['critical-weight-loss-12-plus', 13.5],
  'incomplete-blank': ['', null]
};

describe('Newborn Postnatal Weight-Loss Percentage Calculator scoring engine', () => {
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
      name: 'day-28-below-birth-weight',
      state: {
        context: {
          clinicianName: 'MW C. Patel',
          clinicianRole: 'other',
          assessedAt: '2026-08-22T10:00',
          careSetting: 'postnatal-ward'
        },
        identification: {
          patientIdentifier: 'NEO-9901'
        },
        neonate: {
          birthWeightGrams: 3500,
          currentWeightGrams: 3300,
          postnatalAgeDays: 28
        },
        note: {
          clinicalNotes: 'Day 4 routine postnatal weigh; feeding well.'
        }
      },
      expect: {
        riskBand: '',
        score: 5.7
      },
      flags: ['F-NEO-REGAIN-001'],
      noflags: []
    },
    {
      name: 'birth-weight-in-kilograms',
      state: {
        context: {
          clinicianName: 'MW C. Patel',
          clinicianRole: 'other',
          assessedAt: '2026-08-22T10:00',
          careSetting: 'postnatal-ward'
        },
        identification: {
          patientIdentifier: 'NEO-9901'
        },
        neonate: {
          birthWeightGrams: 3.4,
          currentWeightGrams: 3250,
          postnatalAgeDays: 4
        },
        note: {
          clinicalNotes: 'Day 4 routine postnatal weigh; feeding well.'
        }
      },
      expect: {
        riskBand: '',
        score: null
      },
      flags: ['F-INCOMPLETE-001'],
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
