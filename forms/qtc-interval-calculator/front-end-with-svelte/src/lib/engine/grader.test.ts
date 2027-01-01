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
  ecg: {
    qtMs: null,
    heartRateBpm: null,
    sex: '',
    qtProlongingMeds: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'normal-male',
    description: 'QT 390 ms, HR 70 bpm, male -> Fridericia QTc 411 ms (normal).',
    state: {
      context: {
        clinicianName: 'Dr S. Kapoor',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'cardiology'
      },
      identification: {
        patientIdentifier: 'ECG-3801'
      },
      ecg: {
        qtMs: 390,
        heartRateBpm: 70,
        sex: 'male',
        qtProlongingMeds: 'no'
      },
      note: {
        clinicalNotes: 'Baseline ECG before starting macrolide.'
      }
    }
  },
  {
    name: 'prolonged-female-on-meds',
    description:
      'QT 440 ms, HR 76 bpm, female on antipsychotic -> QTc 476 ms (prolonged + drug flag).',
    state: {
      context: {
        clinicianName: 'Dr S. Kapoor',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'cardiology'
      },
      identification: {
        patientIdentifier: 'ECG-3801'
      },
      ecg: {
        qtMs: 440,
        heartRateBpm: 76,
        sex: 'female',
        qtProlongingMeds: 'yes'
      },
      note: {
        clinicalNotes: 'Baseline ECG before starting macrolide.'
      }
    }
  },
  {
    name: 'critical-tachycardia-tdp',
    description:
      'QT 420 ms, HR 116 bpm, male on amiodarone -> QTc 524 ms (critical TdP + drug + HR divergence).',
    state: {
      context: {
        clinicianName: 'Dr S. Kapoor',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'cardiology'
      },
      identification: {
        patientIdentifier: 'ECG-3801'
      },
      ecg: {
        qtMs: 420,
        heartRateBpm: 116,
        sex: 'male',
        qtProlongingMeds: 'yes'
      },
      note: {
        clinicalNotes: 'Baseline ECG before starting macrolide.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Missing ECG inputs \u2014 withheld QTc clearance.',
    state: {
      context: {
        clinicianName: 'Dr S. Kapoor',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'cardiology'
      },
      identification: {
        patientIdentifier: 'ECG-3801'
      },
      ecg: {
        qtMs: null,
        heartRateBpm: null,
        sex: '',
        qtProlongingMeds: ''
      },
      note: {
        clinicalNotes: 'Baseline ECG before starting macrolide.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'normal-male': ['normal-qtc', 411],
  'prolonged-female-on-meds': ['prolonged-qtc', 476],
  'critical-tachycardia-tdp': ['critical-tdp-risk', 523],
  'incomplete-blank': ['', null]
};

describe('QTc Interval Calculator (Fridericia & Bazett) scoring engine', () => {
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
      name: 'short-qt-300',
      state: {
        context: {
          clinicianName: 'Dr S. Kapoor',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T12:00',
          careSetting: 'cardiology'
        },
        identification: {
          patientIdentifier: 'ECG-3801'
        },
        ecg: {
          qtMs: 300,
          heartRateBpm: 60,
          sex: 'male',
          qtProlongingMeds: 'no'
        },
        note: {
          clinicalNotes: 'Baseline ECG before starting macrolide.'
        }
      },
      expect: {
        riskBand: ''
      },
      flags: ['F-QTC-SHORT-001'],
      noflags: []
    },
    {
      name: 'short-qt-350',
      state: {
        context: {
          clinicianName: 'Dr S. Kapoor',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T12:00',
          careSetting: 'cardiology'
        },
        identification: {
          patientIdentifier: 'ECG-3801'
        },
        ecg: {
          qtMs: 350,
          heartRateBpm: 60,
          sex: 'male',
          qtProlongingMeds: 'no'
        },
        note: {
          clinicalNotes: 'Baseline ECG before starting macrolide.'
        }
      },
      expect: {
        riskBand: ''
      },
      flags: ['F-QTC-SHORT-001'],
      noflags: []
    },
    {
      name: 'no-sex-490',
      state: {
        context: {
          clinicianName: 'Dr S. Kapoor',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T12:00',
          careSetting: 'cardiology'
        },
        identification: {
          patientIdentifier: 'ECG-3801'
        },
        ecg: {
          qtMs: 490,
          heartRateBpm: 60,
          sex: '',
          qtProlongingMeds: 'no'
        },
        note: {
          clinicalNotes: 'Baseline ECG before starting macrolide.'
        }
      },
      expect: {
        riskBand: 'prolonged-qtc'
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
