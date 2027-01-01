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
  preterm: {
    chronologicalAgeWeeks: null,
    gestationAtBirthWeeks: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'term-infant',
    description: '20w chronological, born 39w -> 20w (no adjustment).',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'neonatal-follow-up'
      },
      identification: {
        patientIdentifier: 'PRE-1001'
      },
      preterm: {
        chronologicalAgeWeeks: 20,
        gestationAtBirthWeeks: 39
      },
      note: {
        clinicalNotes: 'Born at 39 weeks term.'
      }
    }
  },
  {
    name: 'late-preterm-34w',
    description: '20w chronological, born 34w -> 14w corrected (immunization flag).',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'neonatal-follow-up'
      },
      identification: {
        patientIdentifier: 'PRE-1001'
      },
      preterm: {
        chronologicalAgeWeeks: 20,
        gestationAtBirthWeeks: 34
      },
      note: {
        clinicalNotes: 'Born at 39 weeks term.'
      }
    }
  },
  {
    name: 'very-preterm-28w',
    description: '20w chronological, born 28w -> 8w corrected (adjust to 2 years).',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'neonatal-follow-up'
      },
      identification: {
        patientIdentifier: 'PRE-1001'
      },
      preterm: {
        chronologicalAgeWeeks: 20,
        gestationAtBirthWeeks: 28
      },
      note: {
        clinicalNotes: 'Born at 39 weeks term.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank preterm inputs \u2014 withheld age calculation.',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'neonatal-follow-up'
      },
      identification: {
        patientIdentifier: 'PRE-1001'
      },
      preterm: {
        chronologicalAgeWeeks: null,
        gestationAtBirthWeeks: null
      },
      note: {
        clinicalNotes: 'Born at 39 weeks term.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'term-infant': ['term-no-adjustment-needed', 20],
  'late-preterm-34w': ['moderate-late-preterm-adjust-to-1y', 14],
  'very-preterm-28w': ['very-or-extremely-preterm-adjust-to-2y', 8],
  'incomplete-blank': ['', null]
};

describe('Preterm Infant Corrected Gestational Age Calculator scoring engine', () => {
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
      name: 'still-preterm',
      state: {
        context: {
          clinicianName: 'Dr E. Brooks',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T10:30',
          careSetting: 'neonatal-follow-up'
        },
        identification: {
          patientIdentifier: 'PRE-1001'
        },
        preterm: {
          chronologicalAgeWeeks: 4,
          gestationAtBirthWeeks: 28
        },
        note: {
          clinicalNotes: 'Born at 39 weeks term.'
        }
      },
      expect: {
        score: -8,
        riskBand: 'very-or-extremely-preterm-adjust-to-2y'
      },
      flags: [],
      noflags: []
    },
    {
      name: 'past-correction-period',
      state: {
        context: {
          clinicianName: 'Dr E. Brooks',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T10:30',
          careSetting: 'neonatal-follow-up'
        },
        identification: {
          patientIdentifier: 'PRE-1001'
        },
        preterm: {
          chronologicalAgeWeeks: 60,
          gestationAtBirthWeeks: 34
        },
        note: {
          clinicalNotes: 'Born at 39 weeks term.'
        }
      },
      expect: {
        score: 54,
        riskBand: 'moderate-late-preterm-adjust-to-1y'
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
