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
  doppler: {
    leftBrachialMmHg: null,
    rightBrachialMmHg: null,
    highestAnkleMmHg: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'normal-1-05',
    description: 'Brachial 130/126, ankle 136 -> ABPI 1.05 (normal).',
    state: {
      context: {
        clinicianName: 'RN E. Ward',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'vascular-clinic'
      },
      identification: {
        patientIdentifier: 'VAS-8001'
      },
      doppler: {
        leftBrachialMmHg: 130,
        rightBrachialMmHg: 126,
        highestAnkleMmHg: 136
      },
      note: {
        clinicalNotes: 'Triphasic pedal signals, venous leg ulcer safe for compression.'
      }
    }
  },
  {
    name: 'mild-pad-0-72',
    description: 'Brachial 140/136, ankle 100 -> ABPI 0.71 (mild-moderate PAD).',
    state: {
      context: {
        clinicianName: 'RN E. Ward',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'vascular-clinic'
      },
      identification: {
        patientIdentifier: 'VAS-8001'
      },
      doppler: {
        leftBrachialMmHg: 140,
        rightBrachialMmHg: 136,
        highestAnkleMmHg: 100
      },
      note: {
        clinicalNotes: 'Triphasic pedal signals, venous leg ulcer safe for compression.'
      }
    }
  },
  {
    name: 'severe-cli-0-40',
    description: 'Brachial 150/144, ankle 60 -> ABPI 0.40 (severe PAD / CLI; no compression).',
    state: {
      context: {
        clinicianName: 'RN E. Ward',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'vascular-clinic'
      },
      identification: {
        patientIdentifier: 'VAS-8001'
      },
      doppler: {
        leftBrachialMmHg: 150,
        rightBrachialMmHg: 144,
        highestAnkleMmHg: 60
      },
      note: {
        clinicalNotes: 'Triphasic pedal signals, venous leg ulcer safe for compression.'
      }
    }
  },
  {
    name: 'calcified-1-46',
    description: 'Brachial 130/128, ankle 190 -> ABPI 1.46 (non-compressible; order TBI).',
    state: {
      context: {
        clinicianName: 'RN E. Ward',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'vascular-clinic'
      },
      identification: {
        patientIdentifier: 'VAS-8001'
      },
      doppler: {
        leftBrachialMmHg: 130,
        rightBrachialMmHg: 128,
        highestAnkleMmHg: 190
      },
      note: {
        clinicalNotes: 'Triphasic pedal signals, venous leg ulcer safe for compression.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank Doppler inputs \u2014 withheld normal ABPI clearance.',
    state: {
      context: {
        clinicianName: 'RN E. Ward',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'vascular-clinic'
      },
      identification: {
        patientIdentifier: 'VAS-8001'
      },
      doppler: {
        leftBrachialMmHg: null,
        rightBrachialMmHg: null,
        highestAnkleMmHg: null
      },
      note: {
        clinicalNotes: 'Triphasic pedal signals, venous leg ulcer safe for compression.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'normal-1-05': ['normal-abpi', 1.05],
  'mild-pad-0-72': ['mild-moderate-pad', 0.71],
  'severe-cli-0-40': ['severe-pad-cli', 0.4],
  'calcified-1-46': ['non-compressible-calcified', 1.46],
  'incomplete-blank': ['', null]
};

describe('Ankle-Brachial Pressure Index (ABPI / ABI) Calculator scoring engine', () => {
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
      name: 'just-below-0-5',
      state: {
        context: {
          clinicianName: 'RN E. Ward',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T10:00',
          careSetting: 'vascular-clinic'
        },
        identification: {
          patientIdentifier: 'VAS-8001'
        },
        doppler: {
          leftBrachialMmHg: 115,
          rightBrachialMmHg: 110,
          highestAnkleMmHg: 57
        },
        note: {
          clinicalNotes: 'Triphasic pedal signals, venous leg ulcer safe for compression.'
        }
      },
      expect: {
        riskBand: 'severe-pad-cli',
        score: 0.496
      },
      flags: ['F-ABPI-CLI-001'],
      noflags: []
    },
    {
      name: 'just-below-0-9',
      state: {
        context: {
          clinicianName: 'RN E. Ward',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T10:00',
          careSetting: 'vascular-clinic'
        },
        identification: {
          patientIdentifier: 'VAS-8001'
        },
        doppler: {
          leftBrachialMmHg: 105,
          rightBrachialMmHg: 100,
          highestAnkleMmHg: 94
        },
        note: {
          clinicalNotes: 'Triphasic pedal signals, venous leg ulcer safe for compression.'
        }
      },
      expect: {
        riskBand: 'mild-moderate-pad',
        score: 0.895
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
