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
  body: {
    heightCm: null,
    actualWeightKg: null,
    sex: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'aligned-male',
    description: 'Male 175 cm, 72 kg -> IBW 70.5 kg, ARDS Vt 423 mL.',
    state: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'IBW-8301'
      },
      body: {
        heightCm: 175,
        actualWeightKg: 72,
        sex: 'male'
      },
      note: {
        clinicalNotes: 'Lung-protective ventilation setup.'
      }
    }
  },
  {
    name: 'underweight-female',
    description: 'Female 165 cm, 46 kg -> IBW 56.9 kg (dose on actual weight).',
    state: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'IBW-8301'
      },
      body: {
        heightCm: 165,
        actualWeightKg: 46,
        sex: 'female'
      },
      note: {
        clinicalNotes: 'Lung-protective ventilation setup.'
      }
    }
  },
  {
    name: 'obese-adjusted-bw',
    description: 'Male 180 cm, 125 kg -> IBW 75.0 kg, AdjBW 95.0 kg, ARDS Vt 450 mL.',
    state: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'IBW-8301'
      },
      body: {
        heightCm: 180,
        actualWeightKg: 125,
        sex: 'male'
      },
      note: {
        clinicalNotes: 'Lung-protective ventilation setup.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank inputs \u2014 withheld IBW clearance.',
    state: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'IBW-8301'
      },
      body: {
        heightCm: null,
        actualWeightKg: null,
        sex: ''
      },
      note: {
        clinicalNotes: 'Lung-protective ventilation setup.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'aligned-male': ['aligned-with-ibw', 70.5],
  'underweight-female': ['use-actual-body-weight-underweight', 56.9],
  'obese-adjusted-bw': ['use-adjusted-body-weight', 75],
  'incomplete-blank': ['', null]
};

describe('Ideal Body Weight (Devine), Adjusted BW & ARDS Tidal Volume Calculator scoring engine', () => {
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
      name: 'just-below-ideal',
      state: {
        context: {
          clinicianName: 'Dr R. Patel',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T11:30',
          careSetting: 'icu'
        },
        identification: {
          patientIdentifier: 'IBW-8301'
        },
        body: {
          heightCm: 175,
          actualWeightKg: 65,
          sex: 'male'
        },
        note: {
          clinicalNotes: 'Lung-protective ventilation setup.'
        }
      },
      expect: {
        riskBand: 'use-actual-body-weight-underweight',
        score: 70.5
      },
      flags: [],
      noflags: ['F-IBW-HEIGHT-001']
    },
    {
      name: 'short-stature',
      state: {
        context: {
          clinicianName: 'Dr R. Patel',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T11:30',
          careSetting: 'icu'
        },
        identification: {
          patientIdentifier: 'IBW-8301'
        },
        body: {
          heightCm: 150,
          actualWeightKg: 48,
          sex: 'male'
        },
        note: {
          clinicalNotes: 'Lung-protective ventilation setup.'
        }
      },
      expect: {
        riskBand: 'aligned-with-ibw',
        score: 47.8
      },
      flags: ['F-IBW-HEIGHT-001'],
      noflags: []
    },
    {
      name: 'exactly-one-point-two-times-ideal',
      state: {
        context: {
          clinicianName: 'Dr R. Patel',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T11:30',
          careSetting: 'icu'
        },
        identification: {
          patientIdentifier: 'IBW-8301'
        },
        body: {
          heightCm: 175,
          actualWeightKg: 85,
          sex: 'male'
        },
        note: {
          clinicalNotes: 'Lung-protective ventilation setup.'
        }
      },
      expect: {
        riskBand: 'use-adjusted-body-weight'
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
