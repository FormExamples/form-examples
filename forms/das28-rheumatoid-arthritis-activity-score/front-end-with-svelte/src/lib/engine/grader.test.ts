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
  ra: {
    tenderJointCount28: null,
    swollenJointCount28: null,
    esrMmHr: null,
    patientGlobalVasMm: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'remission',
    description: 'TJC 0, SJC 0, ESR 10, GH 10 -> DAS28-ESR 1.75 (remission).',
    state: {
      context: {
        clinicianName: 'Dr A. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'rheumatology'
      },
      identification: {
        patientIdentifier: 'RHE-5301'
      },
      ra: {
        tenderJointCount28: 0,
        swollenJointCount28: 0,
        esrMmHr: 10,
        patientGlobalVasMm: 10
      },
      note: {
        clinicalNotes: 'Sustained remission on methotrexate.'
      }
    }
  },
  {
    name: 'low-activity',
    description: 'TJC 1, SJC 1, ESR 14, GH 20 -> DAS28-ESR 2.97 (low disease activity).',
    state: {
      context: {
        clinicianName: 'Dr A. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'rheumatology'
      },
      identification: {
        patientIdentifier: 'RHE-5301'
      },
      ra: {
        tenderJointCount28: 1,
        swollenJointCount28: 1,
        esrMmHr: 14,
        patientGlobalVasMm: 20
      },
      note: {
        clinicalNotes: 'Sustained remission on methotrexate.'
      }
    }
  },
  {
    name: 'moderate-activity',
    description: 'TJC 4, SJC 3, ESR 24, GH 45 -> DAS28-ESR 4.46 (moderate activity).',
    state: {
      context: {
        clinicianName: 'Dr A. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'rheumatology'
      },
      identification: {
        patientIdentifier: 'RHE-5301'
      },
      ra: {
        tenderJointCount28: 4,
        swollenJointCount28: 3,
        esrMmHr: 24,
        patientGlobalVasMm: 45
      },
      note: {
        clinicalNotes: 'Sustained remission on methotrexate.'
      }
    }
  },
  {
    name: 'high-activity-biologic',
    description:
      'TJC 12, SJC 8, ESR 48, GH 75 -> DAS28-ESR 6.49 (high activity; biologic threshold).',
    state: {
      context: {
        clinicianName: 'Dr A. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'rheumatology'
      },
      identification: {
        patientIdentifier: 'RHE-5301'
      },
      ra: {
        tenderJointCount28: 12,
        swollenJointCount28: 8,
        esrMmHr: 48,
        patientGlobalVasMm: 75
      },
      note: {
        clinicalNotes: 'Sustained remission on methotrexate.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank DAS28 inputs \u2014 withheld remission band.',
    state: {
      context: {
        clinicianName: 'Dr A. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'rheumatology'
      },
      identification: {
        patientIdentifier: 'RHE-5301'
      },
      ra: {
        tenderJointCount28: null,
        swollenJointCount28: null,
        esrMmHr: null,
        patientGlobalVasMm: null
      },
      note: {
        clinicalNotes: 'Sustained remission on methotrexate.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  remission: ['remission', 1.75],
  'low-activity': ['low-disease-activity', 2.97],
  'moderate-activity': ['moderate-disease-activity', 4.46],
  'high-activity-biologic': ['high-disease-activity', 6.49],
  'incomplete-blank': ['', null]
};

describe('DAS28-ESR Rheumatoid Arthritis Disease Activity Score scoring engine', () => {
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
      name: 'das28-just-above-5-1',
      state: {
        context: {
          clinicianName: 'Dr A. Singh',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T10:00',
          careSetting: 'rheumatology'
        },
        identification: {
          patientIdentifier: 'RHE-5301'
        },
        ra: {
          tenderJointCount28: 0,
          swollenJointCount28: 3,
          esrMmHr: 99,
          patientGlobalVasMm: 100
        },
        note: {
          clinicalNotes: 'Sustained remission on methotrexate.'
        }
      },
      expect: {
        riskBand: 'high-disease-activity'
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
