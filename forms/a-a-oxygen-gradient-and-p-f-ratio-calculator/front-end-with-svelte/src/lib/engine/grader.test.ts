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
  gas: {
    ageYears: null,
    fio2Percent: null,
    pao2MmHg: null,
    paco2MmHg: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'normal-room-air',
    description: '40y, FiO2 21%, PaO2 92, PaCO2 40 -> P/F 438, A-a 7.7 (normal).',
    state: {
      context: {
        clinicianName: 'Dr P. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'GAS-7701'
      },
      gas: {
        ageYears: 40,
        fio2Percent: 21,
        pao2MmHg: 92,
        paco2MmHg: 40
      },
      note: {
        clinicalNotes: 'Normal room-air ABG.'
      }
    }
  },
  {
    name: 'mild-ards-250',
    description: '55y, FiO2 40%, PaO2 100, PaCO2 38 -> P/F 250 (mild ARDS + elevated A-a).',
    state: {
      context: {
        clinicianName: 'Dr P. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'GAS-7701'
      },
      gas: {
        ageYears: 55,
        fio2Percent: 40,
        pao2MmHg: 100,
        paco2MmHg: 38
      },
      note: {
        clinicalNotes: 'Normal room-air ABG.'
      }
    }
  },
  {
    name: 'moderate-ards-160',
    description: '62y, FiO2 50%, PaO2 80, PaCO2 42 -> P/F 160 (moderate ARDS).',
    state: {
      context: {
        clinicianName: 'Dr P. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'GAS-7701'
      },
      gas: {
        ageYears: 62,
        fio2Percent: 50,
        pao2MmHg: 80,
        paco2MmHg: 42
      },
      note: {
        clinicalNotes: 'Normal room-air ABG.'
      }
    }
  },
  {
    name: 'severe-ards-78',
    description: '68y, FiO2 90%, PaO2 70, PaCO2 48 -> P/F 78 (severe ARDS + elevated A-a).',
    state: {
      context: {
        clinicianName: 'Dr P. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'GAS-7701'
      },
      gas: {
        ageYears: 68,
        fio2Percent: 90,
        pao2MmHg: 70,
        paco2MmHg: 48
      },
      note: {
        clinicalNotes: 'Normal room-air ABG.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank ABG inputs \u2014 withheld normal oxygenation clearance.',
    state: {
      context: {
        clinicianName: 'Dr P. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'GAS-7701'
      },
      gas: {
        ageYears: null,
        fio2Percent: null,
        pao2MmHg: null,
        paco2MmHg: null
      },
      note: {
        clinicalNotes: 'Normal room-air ABG.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'normal-room-air': ['normal-oxygenation', 438],
  'mild-ards-250': ['mild-hypoxaemia-ards', 250],
  'moderate-ards-160': ['moderate-hypoxaemia-ards', 160],
  'severe-ards-78': ['severe-hypoxaemia-ards', 78],
  'incomplete-blank': ['', null]
};

describe('A-a Oxygen Gradient & PaO\u2082/FiO\u2082 (P/F) Ratio Calculator scoring engine', () => {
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

describe('abnormal blood gas with a P/F ratio above 300', () => {
  const grade = (pao2MmHg: number, paco2MmHg: number) =>
    calculateGrade({
      ...blankState,
      gas: { ageYears: 40, fio2Percent: 21, pao2MmHg, paco2MmHg }
    } as never);
  const flagIds = (r: ReturnType<typeof calculateGrade>) =>
    (r.flaggedIssues ?? []).map((f) => f.id);

  it('withholds the normal band for hypercapnia', () => {
    const result = grade(70, 60);
    expect(result.score).toBe(333);
    expect(result.riskBand).toBe('');
    expect(flagIds(result)).toEqual(['F-GAS-HYPOX-001', 'F-GAS-HYPERCAP-001']);
  });

  it('withholds the normal band for hypocapnia', () => {
    const result = grade(100, 28);
    expect(result.riskBand).toBe('');
    expect(flagIds(result)).toEqual(['F-GAS-SHUNT-001', 'F-GAS-HYPOCAP-001']);
  });

  it('withholds the normal band for hypoxaemia', () => {
    const result = grade(65, 40);
    expect(result.riskBand).toBe('');
    expect(flagIds(result)).toEqual(['F-GAS-SHUNT-001', 'F-GAS-HYPOX-001']);
  });

  it('is normal at the limits', () => {
    const result = grade(80, 45);
    expect(result.riskBand).toBe('normal-oxygenation');
    expect(flagIds(result)).toEqual([]);
  });
});
