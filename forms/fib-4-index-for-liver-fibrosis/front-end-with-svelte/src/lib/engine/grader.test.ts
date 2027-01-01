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
  labs: {
    ageYears: null,
    astUL: null,
    altUL: null,
    platelets10e9L: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-risk-adult',
    description: '45y, AST 24, ALT 25, Plt 250 -> FIB-4 = 0.86 (low risk).',
    state: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'LIV-2501'
      },
      labs: {
        ageYears: 45,
        astUL: 24,
        altUL: 25,
        platelets10e9L: 250
      },
      note: {
        clinicalNotes: 'Routine MASLD fibrosis screen.'
      }
    }
  },
  {
    name: 'low-risk-elderly-adjusted',
    description:
      '70y, AST 28, ALT 25, Plt 210 -> FIB-4 = 1.87 (< 2.00 age-adjusted cutoff, low risk).',
    state: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'LIV-2501'
      },
      labs: {
        ageYears: 70,
        astUL: 28,
        altUL: 25,
        platelets10e9L: 210
      },
      note: {
        clinicalNotes: 'Routine MASLD fibrosis screen.'
      }
    }
  },
  {
    name: 'low-risk-young-caveat',
    description:
      '28y, AST 22, ALT 25, Plt 260 -> FIB-4 = 0.47 with young-adult interpretation caveat.',
    state: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'LIV-2501'
      },
      labs: {
        ageYears: 28,
        astUL: 22,
        altUL: 25,
        platelets10e9L: 260
      },
      note: {
        clinicalNotes: 'Routine MASLD fibrosis screen.'
      }
    }
  },
  {
    name: 'indeterminate',
    description: '55y, AST 45, ALT 36, Plt 210 -> FIB-4 = 1.96 (indeterminate; ELF / FibroScan).',
    state: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'LIV-2501'
      },
      labs: {
        ageYears: 55,
        astUL: 45,
        altUL: 36,
        platelets10e9L: 210
      },
      note: {
        clinicalNotes: 'Routine MASLD fibrosis screen.'
      }
    }
  },
  {
    name: 'high-risk-cirrhosis',
    description: '62y, AST 85, ALT 49, Plt 110 -> FIB-4 = 6.84 (high risk; hepatology referral).',
    state: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'LIV-2501'
      },
      labs: {
        ageYears: 62,
        astUL: 85,
        altUL: 49,
        platelets10e9L: 110
      },
      note: {
        clinicalNotes: 'Routine MASLD fibrosis screen.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Missing lab values \u2014 withheld FIB-4 score and band.',
    state: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'LIV-2501'
      },
      labs: {
        ageYears: null,
        astUL: null,
        altUL: null,
        platelets10e9L: null
      },
      note: {
        clinicalNotes: 'Routine MASLD fibrosis screen.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-risk-adult': ['low-risk-fibrosis', 0.86],
  'low-risk-elderly-adjusted': ['low-risk-fibrosis', 1.87],
  'low-risk-young-caveat': ['low-risk-fibrosis', 0.47],
  indeterminate: ['indeterminate', 1.96],
  'high-risk-cirrhosis': ['high-risk-fibrosis', 6.84],
  'incomplete-blank': ['', null]
};

describe('FIB-4 Index for Liver Fibrosis scoring engine', () => {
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
      name: 'fib4-just-above-2-67',
      state: {
        context: {
          clinicianName: 'Dr S. Kaur',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T12:00',
          careSetting: 'primary-care'
        },
        identification: {
          patientIdentifier: 'LIV-2501'
        },
        labs: {
          ageYears: 50,
          astUL: 53.47,
          altUL: 25,
          platelets10e9L: 200
        },
        note: {
          clinicalNotes: 'Routine MASLD fibrosis screen.'
        }
      },
      expect: {
        riskBand: 'high-risk-fibrosis'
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
