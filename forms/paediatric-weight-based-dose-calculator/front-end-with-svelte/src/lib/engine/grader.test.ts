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
  dose: {
    weightKg: null,
    mgPerKgPerDay: null,
    dosesPerDay: null,
    adultMaxSingleDoseMg: null,
    suspensionMgPer5Ml: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'standard-15kg-child',
    description: '15 kg, 45 mg/kg/day TDS, 250 mg/5 mL -> 225 mg = 4.5 mL.',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'PED-9201'
      },
      dose: {
        weightKg: 15,
        mgPerKgPerDay: 45,
        dosesPerDay: 3,
        adultMaxSingleDoseMg: 500,
        suspensionMgPer5Ml: 250
      },
      note: {
        clinicalNotes: 'Amoxicillin 250 mg/5 mL oral suspension.'
      }
    }
  },
  {
    name: 'adolescent-adult-cap',
    description: '55 kg adolescent, 45 mg/kg/day TDS -> capped at 500 mg (10.0 mL).',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'PED-9201'
      },
      dose: {
        weightKg: 55,
        mgPerKgPerDay: 45,
        dosesPerDay: 3,
        adultMaxSingleDoseMg: 500,
        suspensionMgPer5Ml: 250
      },
      note: {
        clinicalNotes: 'Amoxicillin 250 mg/5 mL oral suspension.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank dosing inputs \u2014 withheld dose volume.',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'PED-9201'
      },
      dose: {
        weightKg: null,
        mgPerKgPerDay: null,
        dosesPerDay: null,
        adultMaxSingleDoseMg: null,
        suspensionMgPer5Ml: null
      },
      note: {
        clinicalNotes: 'Amoxicillin 250 mg/5 mL oral suspension.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'standard-15kg-child': ['weight-based-dose-ready', 4.5],
  'adolescent-adult-cap': ['capped-at-adult-maximum', 10],
  'incomplete-blank': ['', null]
};

describe('Paediatric Weight-Based Dose & Liquid Volume Calculator scoring engine', () => {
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
      name: 'tiny-dose',
      state: {
        context: {
          clinicianName: 'Dr E. Brooks',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T11:00',
          careSetting: 'paediatrics'
        },
        identification: {
          patientIdentifier: 'PED-9201'
        },
        dose: {
          weightKg: 2,
          mgPerKgPerDay: 0.1,
          dosesPerDay: 6,
          adultMaxSingleDoseMg: 500,
          suspensionMgPer5Ml: 250
        },
        note: {
          clinicalNotes: 'Amoxicillin 250 mg/5 mL oral suspension.'
        }
      },
      expect: {
        riskBand: ''
      },
      flags: ['F-PED-VOL-001'],
      noflags: []
    },
    {
      name: 'neonate-0-15-mg',
      state: {
        context: {
          clinicianName: 'Dr E. Brooks',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T11:00',
          careSetting: 'paediatrics'
        },
        identification: {
          patientIdentifier: 'PED-9201'
        },
        dose: {
          weightKg: 3,
          mgPerKgPerDay: 0.3,
          dosesPerDay: 6,
          adultMaxSingleDoseMg: 500,
          suspensionMgPer5Ml: 1
        },
        note: {
          clinicalNotes: 'Amoxicillin 250 mg/5 mL oral suspension.'
        }
      },
      expect: {
        riskBand: 'weight-based-dose-ready',
        score: 0.75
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
