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
  vitals: {
    systolicBpMmHg: null,
    diastolicBpMmHg: null,
    heartRateBpm: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'normal-map-90',
    description: 'BP 120/75, HR 72 -> MAP 90, SI 0.60.',
    state: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'HD-7601'
      },
      vitals: {
        systolicBpMmHg: 120,
        diastolicBpMmHg: 75,
        heartRateBpm: 72
      },
      note: {
        clinicalNotes: 'Haemodynamically stable.'
      }
    }
  },
  {
    name: 'hypertensive-map-130',
    description: 'BP 180/105, HR 78 -> MAP 130 (hypertensive elevation).',
    state: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'HD-7601'
      },
      vitals: {
        systolicBpMmHg: 180,
        diastolicBpMmHg: 105,
        heartRateBpm: 78
      },
      note: {
        clinicalNotes: 'Haemodynamically stable.'
      }
    }
  },
  {
    name: 'septic-shock-map-57',
    description: 'BP 84/44, HR 118 -> MAP 57, SI 1.40 (both high flags).',
    state: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'HD-7601'
      },
      vitals: {
        systolicBpMmHg: 84,
        diastolicBpMmHg: 44,
        heartRateBpm: 118
      },
      note: {
        clinicalNotes: 'Haemodynamically stable.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank vitals \u2014 withheld normal perfusion clearance.',
    state: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'HD-7601'
      },
      vitals: {
        systolicBpMmHg: null,
        diastolicBpMmHg: null,
        heartRateBpm: null
      },
      note: {
        clinicalNotes: 'Haemodynamically stable.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'normal-map-90': ['normal-perfusion', 90],
  'hypertensive-map-130': ['hypertensive-elevation', 130],
  'septic-shock-map-57': ['haemodynamic-instability-shock', 57],
  'incomplete-blank': ['', null]
};

describe('Mean Arterial Pressure (MAP), Pulse Pressure & Shock Index Calculator scoring engine', () => {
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
      name: 'hypotension-80-60',
      state: {
        context: {
          clinicianName: 'RN K. Patel',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T13:00',
          careSetting: 'emergency'
        },
        identification: {
          patientIdentifier: 'HD-7601'
        },
        vitals: {
          systolicBpMmHg: 80,
          diastolicBpMmHg: 60,
          heartRateBpm: 60
        },
        note: {
          clinicalNotes: 'Haemodynamically stable.'
        }
      },
      expect: {
        riskBand: 'haemodynamic-instability-shock'
      },
      flags: ['F-HD-HYPOTENSION-001'],
      noflags: []
    },
    {
      name: 'severe-hypertension-210-60',
      state: {
        context: {
          clinicianName: 'RN K. Patel',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T13:00',
          careSetting: 'emergency'
        },
        identification: {
          patientIdentifier: 'HD-7601'
        },
        vitals: {
          systolicBpMmHg: 210,
          diastolicBpMmHg: 60,
          heartRateBpm: 72
        },
        note: {
          clinicalNotes: 'Haemodynamically stable.'
        }
      },
      expect: {
        riskBand: 'hypertensive-elevation'
      },
      flags: ['F-HD-HYPERTENSION-001'],
      noflags: []
    },
    {
      name: 'narrow-pulse-95-85',
      state: {
        context: {
          clinicianName: 'RN K. Patel',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T13:00',
          careSetting: 'emergency'
        },
        identification: {
          patientIdentifier: 'HD-7601'
        },
        vitals: {
          systolicBpMmHg: 95,
          diastolicBpMmHg: 85,
          heartRateBpm: 60
        },
        note: {
          clinicalNotes: 'Haemodynamically stable.'
        }
      },
      expect: {
        riskBand: ''
      },
      flags: ['F-HD-PP-001'],
      noflags: []
    },
    {
      name: 'swapped-60-120',
      state: {
        context: {
          clinicianName: 'RN K. Patel',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T13:00',
          careSetting: 'emergency'
        },
        identification: {
          patientIdentifier: 'HD-7601'
        },
        vitals: {
          systolicBpMmHg: 60,
          diastolicBpMmHg: 120,
          heartRateBpm: 50
        },
        note: {
          clinicalNotes: 'Haemodynamically stable.'
        }
      },
      expect: {
        riskBand: '',
        score: null
      },
      flags: ['F-HD-INPUT-001', 'F-HD-HYPOTENSION-001'],
      noflags: []
    },
    {
      name: 'swapped-95-140',
      state: {
        context: {
          clinicianName: 'RN K. Patel',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T13:00',
          careSetting: 'emergency'
        },
        identification: {
          patientIdentifier: 'HD-7601'
        },
        vitals: {
          systolicBpMmHg: 95,
          diastolicBpMmHg: 100,
          heartRateBpm: 60
        },
        note: {
          clinicalNotes: 'Haemodynamically stable.'
        }
      },
      expect: {
        riskBand: '',
        score: null
      },
      flags: ['F-HD-INPUT-001'],
      noflags: []
    },
    {
      name: 'map-just-below-65',
      state: {
        context: {
          clinicianName: 'RN K. Patel',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T13:00',
          careSetting: 'emergency'
        },
        identification: {
          patientIdentifier: 'HD-7601'
        },
        vitals: {
          systolicBpMmHg: 90,
          diastolicBpMmHg: 52,
          heartRateBpm: 60
        },
        note: {
          clinicalNotes: 'Haemodynamically stable.'
        }
      },
      expect: {
        riskBand: 'haemodynamic-instability-shock',
        score: 64
      },
      flags: ['F-HD-MAP-001'],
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
