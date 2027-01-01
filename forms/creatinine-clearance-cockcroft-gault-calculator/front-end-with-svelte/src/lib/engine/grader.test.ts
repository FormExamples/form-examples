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
  params: {
    ageYears: null,
    dosingWeightKg: null,
    serumCreatinineUmolL: null,
    sex: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'normal-male-109',
    description: '45y male, 75 kg, SCr 80 umol/L -> CrCl 109.3 mL/min.',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'REN-7001'
      },
      params: {
        ageYears: 45,
        dosingWeightKg: 75,
        serumCreatinineUmolL: 80,
        sex: 'male'
      },
      note: {
        clinicalNotes: 'DOAC initiation dosing check.'
      }
    }
  },
  {
    name: 'moderate-female-44',
    description: '76y female, 60 kg, SCr 102 umol/L -> CrCl 44.1 mL/min.',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'REN-7001'
      },
      params: {
        ageYears: 76,
        dosingWeightKg: 60,
        serumCreatinineUmolL: 102,
        sex: 'female'
      },
      note: {
        clinicalNotes: 'DOAC initiation dosing check.'
      }
    }
  },
  {
    name: 'severe-impairment-22',
    description: '80y female, 55 kg, SCr 175 umol/L -> CrCl 22.1 mL/min.',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'REN-7001'
      },
      params: {
        ageYears: 80,
        dosingWeightKg: 55,
        serumCreatinineUmolL: 175,
        sex: 'female'
      },
      note: {
        clinicalNotes: 'DOAC initiation dosing check.'
      }
    }
  },
  {
    name: 'kidney-failure-12',
    description: '78y male, 68 kg, SCr 425 umol/L -> CrCl 12.2 mL/min.',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'REN-7001'
      },
      params: {
        ageYears: 78,
        dosingWeightKg: 68,
        serumCreatinineUmolL: 425,
        sex: 'male'
      },
      note: {
        clinicalNotes: 'DOAC initiation dosing check.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank Cockcroft-Gault inputs \u2014 withheld normal clearance.',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'REN-7001'
      },
      params: {
        ageYears: null,
        dosingWeightKg: null,
        serumCreatinineUmolL: null,
        sex: ''
      },
      note: {
        clinicalNotes: 'DOAC initiation dosing check.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'normal-male-109': ['normal-or-mild', 109.3],
  'moderate-female-44': ['moderate-impairment', 39.3],
  'severe-impairment-22': ['severe-impairment', 19.7],
  'kidney-failure-12': ['kidney-failure', 12.2],
  'incomplete-blank': ['', null]
};

describe('Creatinine Clearance Calculator (Cockcroft-Gault) scoring engine', () => {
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
      name: 'crcl-just-below-30',
      state: {
        context: {
          clinicianName: 'Pharm R. Patel',
          clinicianRole: 'other',
          assessedAt: '2026-08-22T10:00',
          careSetting: 'pharmacy'
        },
        identification: {
          patientIdentifier: 'REN-7001'
        },
        params: {
          ageYears: 68,
          dosingWeightKg: 72,
          serumCreatinineUmolL: 212.45,
          sex: 'male'
        },
        note: {
          clinicalNotes: 'DOAC initiation dosing check.'
        }
      },
      expect: {
        riskBand: 'severe-impairment',
        score: 29.96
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
