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
  iadl: {
    telephone: '',
    shopping: '',
    foodPreparation: '',
    housekeeping: '',
    laundry: '',
    transportation: '',
    medications: '',
    finances: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'independent-8',
    description: 'Independent in all 8 IADL domains \u2014 Lawton 8/8.',
    state: {
      context: {
        clinicianName: 'OT K. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'geriatric-clinic'
      },
      identification: {
        patientIdentifier: 'GER-2201'
      },
      iadl: {
        telephone: 'independent',
        shopping: 'independent',
        foodPreparation: 'independent',
        housekeeping: 'independent',
        laundry: 'independent',
        transportation: 'independent',
        medications: 'independent',
        finances: 'independent'
      },
      note: {
        clinicalNotes: 'Manages home, medications, and finances independently.'
      }
    }
  },
  {
    name: 'moderate-5',
    description:
      'Independent in 5 domains, needs help with transport, medications, and finances \u2014 Lawton 5/8.',
    state: {
      context: {
        clinicianName: 'OT K. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'geriatric-clinic'
      },
      identification: {
        patientIdentifier: 'GER-2201'
      },
      iadl: {
        telephone: 'independent',
        shopping: 'independent',
        foodPreparation: 'independent',
        housekeeping: 'independent',
        laundry: 'independent',
        transportation: 'dependent',
        medications: 'dependent',
        finances: 'dependent'
      },
      note: {
        clinicalNotes: 'Manages home, medications, and finances independently.'
      }
    }
  },
  {
    name: 'dependent-0',
    description: 'Dependent across all 8 domains \u2014 Lawton 0/8.',
    state: {
      context: {
        clinicianName: 'OT K. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'geriatric-clinic'
      },
      identification: {
        patientIdentifier: 'GER-2201'
      },
      iadl: {
        telephone: 'dependent',
        shopping: 'dependent',
        foodPreparation: 'dependent',
        housekeeping: 'dependent',
        laundry: 'dependent',
        transportation: 'dependent',
        medications: 'dependent',
        finances: 'dependent'
      },
      note: {
        clinicalNotes: 'Manages home, medications, and finances independently.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All 8 domains blank \u2014 withheld band.',
    state: {
      context: {
        clinicianName: 'OT K. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'geriatric-clinic'
      },
      identification: {
        patientIdentifier: 'GER-2201'
      },
      iadl: {
        telephone: '',
        shopping: '',
        foodPreparation: '',
        housekeeping: '',
        laundry: '',
        transportation: '',
        medications: '',
        finances: ''
      },
      note: {
        clinicalNotes: 'Manages home, medications, and finances independently.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'independent-8': ['high-function-independent', 8],
  'moderate-5': ['moderate-impairment', 5],
  'dependent-0': ['low-function-dependent', 0],
  'incomplete-blank': ['', null]
};

describe('Lawton-Brody Instrumental Activities of Daily Living (IADL) Scale scoring engine', () => {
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
      name: 'some-help-still-scores',
      state: {
        context: {
          clinicianName: 'OT K. Patel',
          clinicianRole: 'other',
          assessedAt: '2026-08-22T11:00',
          careSetting: 'geriatric-clinic'
        },
        identification: {
          patientIdentifier: 'GER-2201'
        },
        iadl: {
          telephone: 'assisted',
          shopping: 'independent',
          foodPreparation: 'independent',
          housekeeping: 'assisted',
          laundry: 'assisted',
          transportation: 'assisted',
          medications: 'independent',
          finances: 'assisted'
        },
        note: {
          clinicalNotes: 'Manages home, medications, and finances independently.'
        }
      },
      expect: {
        score: 8,
        riskBand: 'high-function-independent'
      },
      flags: [],
      noflags: ['F-LAWTON-FIN-001']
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
