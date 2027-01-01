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
  mbd: {
    correctedCalciumMmolL: null,
    serumPhosphateMmolL: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'within-targets',
    description: 'Ca 2.3, PO4 1.2 -> product 2.76 mmol2/L2 (within targets).',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'MBD-1701'
      },
      mbd: {
        correctedCalciumMmolL: 2.3,
        serumPhosphateMmolL: 1.2
      },
      note: {
        clinicalNotes: 'Monthly haemodialysis CKD-MBD bloods.'
      }
    }
  },
  {
    name: 'hyperphosphataemia-only',
    description: 'Ca 2.2, PO4 1.7 -> product 3.74 (individual PO4 elevated).',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'MBD-1701'
      },
      mbd: {
        correctedCalciumMmolL: 2.2,
        serumPhosphateMmolL: 1.7
      },
      note: {
        clinicalNotes: 'Monthly haemodialysis CKD-MBD bloods.'
      }
    }
  },
  {
    name: 'high-calcification-risk',
    description:
      'Ca 2.5, PO4 2.2 -> product 5.50 mmol2/L2 / 68.3 mg2/dL2 (high vascular calcification alert).',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'MBD-1701'
      },
      mbd: {
        correctedCalciumMmolL: 2.5,
        serumPhosphateMmolL: 2.2
      },
      note: {
        clinicalNotes: 'Monthly haemodialysis CKD-MBD bloods.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank CKD-MBD labs \u2014 withheld target clearance.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'MBD-1701'
      },
      mbd: {
        correctedCalciumMmolL: null,
        serumPhosphateMmolL: null
      },
      note: {
        clinicalNotes: 'Monthly haemodialysis CKD-MBD bloods.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'within-targets': ['within-ckd-mbd-targets', 2.76],
  'hyperphosphataemia-only': ['individual-mineral-abnormality', 3.74],
  'high-calcification-risk': ['high-vascular-calcification-risk', 5.5],
  'incomplete-blank': ['', null]
};

describe('CKD-MBD Calcium-Phosphate Product (Ca \u00d7 PO\u2084) Calculator scoring engine', () => {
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
      name: 'severe-low-phosphate',
      state: {
        context: {
          clinicianName: 'Dr S. Patel',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T14:00',
          careSetting: 'nephrology'
        },
        identification: {
          patientIdentifier: 'MBD-1701'
        },
        mbd: {
          correctedCalciumMmolL: 2.3,
          serumPhosphateMmolL: 0.3
        },
        note: {
          clinicalNotes: 'Monthly haemodialysis CKD-MBD bloods.'
        }
      },
      expect: {
        riskBand: 'individual-mineral-abnormality'
      },
      flags: ['F-MBD-PHOS-LOW-001'],
      noflags: []
    },
    {
      name: 'mild-low-phosphate',
      state: {
        context: {
          clinicianName: 'Dr S. Patel',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T14:00',
          careSetting: 'nephrology'
        },
        identification: {
          patientIdentifier: 'MBD-1701'
        },
        mbd: {
          correctedCalciumMmolL: 2.3,
          serumPhosphateMmolL: 0.6
        },
        note: {
          clinicalNotes: 'Monthly haemodialysis CKD-MBD bloods.'
        }
      },
      expect: {
        riskBand: 'individual-mineral-abnormality'
      },
      flags: ['F-MBD-PHOS-LOW-001'],
      noflags: []
    },
    {
      name: 'severe-hypercalcaemia',
      state: {
        context: {
          clinicianName: 'Dr S. Patel',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T14:00',
          careSetting: 'nephrology'
        },
        identification: {
          patientIdentifier: 'MBD-1701'
        },
        mbd: {
          correctedCalciumMmolL: 3.6,
          serumPhosphateMmolL: 1.2
        },
        note: {
          clinicalNotes: 'Monthly haemodialysis CKD-MBD bloods.'
        }
      },
      expect: {
        riskBand: 'individual-mineral-abnormality'
      },
      flags: ['F-MBD-CA-SEVERE-001'],
      noflags: []
    },
    {
      name: 'severe-hypocalcaemia',
      state: {
        context: {
          clinicianName: 'Dr S. Patel',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T14:00',
          careSetting: 'nephrology'
        },
        identification: {
          patientIdentifier: 'MBD-1701'
        },
        mbd: {
          correctedCalciumMmolL: 1.6,
          serumPhosphateMmolL: 1.2
        },
        note: {
          clinicalNotes: 'Monthly haemodialysis CKD-MBD bloods.'
        }
      },
      expect: {
        riskBand: 'individual-mineral-abnormality'
      },
      flags: ['F-MBD-CA-SEVERE-001'],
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
