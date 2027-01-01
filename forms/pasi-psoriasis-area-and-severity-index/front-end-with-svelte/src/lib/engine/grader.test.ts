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
  pasi: {
    headArea: null,
    headSeveritySum: null,
    upperArea: null,
    upperSeveritySum: null,
    trunkArea: null,
    trunkSeveritySum: null,
    lowerArea: null,
    lowerSeveritySum: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'mild-2-1',
    description: 'PASI 2.1 \u2014 mild localized psoriasis.',
    state: {
      context: {
        clinicianName: 'Dr J. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'dermatology'
      },
      identification: {
        patientIdentifier: 'DRM-5601'
      },
      pasi: {
        headArea: 1,
        headSeveritySum: 3,
        upperArea: 1,
        upperSeveritySum: 3,
        trunkArea: 0,
        trunkSeveritySum: 0,
        lowerArea: 1,
        lowerSeveritySum: 3
      },
      note: {
        clinicalNotes: 'Mild localized plaque psoriasis.'
      }
    }
  },
  {
    name: 'moderate-7-2',
    description: 'PASI 7.2 \u2014 moderate plaque psoriasis.',
    state: {
      context: {
        clinicianName: 'Dr J. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'dermatology'
      },
      identification: {
        patientIdentifier: 'DRM-5601'
      },
      pasi: {
        headArea: 1,
        headSeveritySum: 6,
        upperArea: 2,
        upperSeveritySum: 6,
        trunkArea: 1,
        trunkSeveritySum: 6,
        lowerArea: 1,
        lowerSeveritySum: 6
      },
      note: {
        clinicalNotes: 'Mild localized plaque psoriasis.'
      }
    }
  },
  {
    name: 'severe-24-0',
    description: 'PASI 24.0 \u2014 severe extensive psoriasis meeting biologic threshold.',
    state: {
      context: {
        clinicianName: 'Dr J. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'dermatology'
      },
      identification: {
        patientIdentifier: 'DRM-5601'
      },
      pasi: {
        headArea: 3,
        headSeveritySum: 8,
        upperArea: 3,
        upperSeveritySum: 8,
        trunkArea: 3,
        trunkSeveritySum: 8,
        lowerArea: 3,
        lowerSeveritySum: 8
      },
      note: {
        clinicalNotes: 'Mild localized plaque psoriasis.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank PASI \u2014 withheld mild clearance.',
    state: {
      context: {
        clinicianName: 'Dr J. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'dermatology'
      },
      identification: {
        patientIdentifier: 'DRM-5601'
      },
      pasi: {
        headArea: null,
        headSeveritySum: null,
        upperArea: null,
        upperSeveritySum: null,
        trunkArea: null,
        trunkSeveritySum: null,
        lowerArea: null,
        lowerSeveritySum: null
      },
      note: {
        clinicalNotes: 'Mild localized plaque psoriasis.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'mild-2-1': ['mild-psoriasis', 2.1],
  'moderate-7-2': ['moderate-psoriasis', 7.2],
  'severe-24-0': ['severe-psoriasis', 24],
  'incomplete-blank': ['', null]
};

describe('PASI \u2014 Psoriasis Area and Severity Index scoring engine', () => {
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
      name: 'severity-without-area',
      state: {
        context: {
          clinicianName: 'Dr J. Patel',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T11:30',
          careSetting: 'dermatology'
        },
        identification: {
          patientIdentifier: 'DRM-5601'
        },
        pasi: {
          headArea: 1,
          headSeveritySum: 3,
          upperArea: 1,
          upperSeveritySum: 3,
          trunkArea: 0,
          trunkSeveritySum: 12,
          lowerArea: 1,
          lowerSeveritySum: 3
        },
        note: {
          clinicalNotes: 'Mild localized plaque psoriasis.'
        }
      },
      expect: {
        riskBand: '',
        score: null
      },
      flags: ['F-PASI-CHECK-001'],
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
