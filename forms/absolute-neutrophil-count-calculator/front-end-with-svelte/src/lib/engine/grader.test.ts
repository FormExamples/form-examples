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
  cbc: {
    wbc10e9L: null,
    segmentedNeutrophilsPct: null,
    bandsPct: null,
    febrileOrUnwell: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'normal-3-6',
    description: 'WBC 6.0, 58% segs + 2% bands -> ANC 3.60 (normal).',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ANC-1301'
      },
      cbc: {
        wbc10e9L: 6.0,
        segmentedNeutrophilsPct: 58,
        bandsPct: 2,
        febrileOrUnwell: 'no'
      },
      note: {
        clinicalNotes: 'Pre-cycle chemotherapy bloods.'
      }
    }
  },
  {
    name: 'mild-1-2',
    description: 'WBC 3.0, 40% segs -> ANC 1.20 (mild neutropenia).',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ANC-1301'
      },
      cbc: {
        wbc10e9L: 3.0,
        segmentedNeutrophilsPct: 40,
        bandsPct: 0,
        febrileOrUnwell: 'no'
      },
      note: {
        clinicalNotes: 'Pre-cycle chemotherapy bloods.'
      }
    }
  },
  {
    name: 'moderate-0-72',
    description: 'WBC 1.8, 40% segs -> ANC 0.72 (moderate neutropenia).',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ANC-1301'
      },
      cbc: {
        wbc10e9L: 1.8,
        segmentedNeutrophilsPct: 40,
        bandsPct: 0,
        febrileOrUnwell: 'no'
      },
      note: {
        clinicalNotes: 'Pre-cycle chemotherapy bloods.'
      }
    }
  },
  {
    name: 'severe-febrile-sepsis',
    description:
      'WBC 0.8, 20% segs, fever 38.6 C -> ANC 0.16 (1-hour neutropenic sepsis emergency).',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ANC-1301'
      },
      cbc: {
        wbc10e9L: 0.8,
        segmentedNeutrophilsPct: 20,
        bandsPct: 0,
        febrileOrUnwell: 'yes'
      },
      note: {
        clinicalNotes: 'Pre-cycle chemotherapy bloods.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank FBC \u2014 withheld normal ANC clearance.',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ANC-1301'
      },
      cbc: {
        wbc10e9L: null,
        segmentedNeutrophilsPct: null,
        bandsPct: null,
        febrileOrUnwell: ''
      },
      note: {
        clinicalNotes: 'Pre-cycle chemotherapy bloods.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'normal-3-6': ['normal-anc', 3.6],
  'mild-1-2': ['mild-neutropenia', 1.2],
  'moderate-0-72': ['moderate-neutropenia', 0.72],
  'severe-febrile-sepsis': ['severe-neutropenia', 0.16],
  'incomplete-blank': ['', null]
};

describe('Absolute Neutrophil Count (ANC) & Neutropenic Sepsis Calculator scoring engine', () => {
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
      name: 'febrile-exactly-0-5',
      state: {
        context: {
          clinicianName: 'Dr R. Adams',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T12:00',
          careSetting: 'oncology'
        },
        identification: {
          patientIdentifier: 'ANC-1301'
        },
        cbc: {
          wbc10e9L: 1,
          segmentedNeutrophilsPct: 50,
          bandsPct: 0,
          febrileOrUnwell: 'yes'
        },
        note: {
          clinicalNotes: 'Pre-cycle chemotherapy bloods.'
        }
      },
      expect: {
        riskBand: 'severe-neutropenia',
        score: 0.5
      },
      flags: ['F-ANC-NEUTSEP-001'],
      noflags: []
    },
    {
      name: 'febrile-0-504',
      state: {
        context: {
          clinicianName: 'Dr R. Adams',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T12:00',
          careSetting: 'oncology'
        },
        identification: {
          patientIdentifier: 'ANC-1301'
        },
        cbc: {
          wbc10e9L: 1.2,
          segmentedNeutrophilsPct: 42,
          bandsPct: 0,
          febrileOrUnwell: 'yes'
        },
        note: {
          clinicalNotes: 'Pre-cycle chemotherapy bloods.'
        }
      },
      expect: {
        riskBand: 'moderate-neutropenia',
        score: 0.504
      },
      flags: [],
      noflags: ['F-ANC-NEUTSEP-001']
    },
    {
      name: 'febrile-no-count',
      state: {
        context: {
          clinicianName: 'Dr R. Adams',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T12:00',
          careSetting: 'oncology'
        },
        identification: {
          patientIdentifier: 'ANC-1301'
        },
        cbc: {
          wbc10e9L: null,
          segmentedNeutrophilsPct: 20,
          bandsPct: 0,
          febrileOrUnwell: 'yes'
        },
        note: {
          clinicalNotes: 'Pre-cycle chemotherapy bloods.'
        }
      },
      expect: {
        riskBand: ''
      },
      flags: ['F-ANC-FEBRILE-001'],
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
