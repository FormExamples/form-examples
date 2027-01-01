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
  fluid: {
    weightKg: null,
    fluidRestriction: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'infant-8kg-full',
    description: '8 kg infant, full maintenance -> 32 mL/hr (768 mL/24h).',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'IVF-7301'
      },
      fluid: {
        weightKg: 8,
        fluidRestriction: 'full-maintenance'
      },
      note: {
        clinicalNotes: 'Nil by mouth pre-op maintenance.'
      }
    }
  },
  {
    name: 'child-15kg-restricted',
    description: '15 kg child with pneumonia, 2/3 restriction -> 33.3 mL/hr.',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'IVF-7301'
      },
      fluid: {
        weightKg: 15,
        fluidRestriction: 'two-thirds'
      },
      note: {
        clinicalNotes: 'Nil by mouth pre-op maintenance.'
      }
    }
  },
  {
    name: 'adult-75kg-capped',
    description: '75 kg adult -> capped at 100 mL/hr (2,400 mL/24h).',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'IVF-7301'
      },
      fluid: {
        weightKg: 75,
        fluidRestriction: 'full-maintenance'
      },
      note: {
        clinicalNotes: 'Nil by mouth pre-op maintenance.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank inputs \u2014 withheld maintenance rate.',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'IVF-7301'
      },
      fluid: {
        weightKg: null,
        fluidRestriction: ''
      },
      note: {
        clinicalNotes: 'Nil by mouth pre-op maintenance.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'infant-8kg-full': ['standard-maintenance-rate', 32],
  'child-15kg-restricted': ['restricted-maintenance-rate', 33.3],
  'adult-75kg-capped': ['standard-maintenance-rate', 100],
  'incomplete-blank': ['', null]
};

describe('Maintenance IV Fluids Calculator (Holliday-Segar 4-2-1 Rule) scoring engine', () => {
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
      name: 'restricted-90kg-capped-first',
      state: {
        context: {
          clinicianName: 'Dr E. Brooks',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T11:30',
          careSetting: 'paediatrics'
        },
        identification: {
          patientIdentifier: 'IVF-7301'
        },
        fluid: {
          weightKg: 90,
          fluidRestriction: 'two-thirds'
        },
        note: {
          clinicalNotes: 'Nil by mouth pre-op maintenance.'
        }
      },
      expect: {
        score: 66.7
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
