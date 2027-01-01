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
  cardio: {
    ageYears: null,
    restingHeartRateBpm: null,
    targetIntensityPct: null,
    onBetaBlocker: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'moderate-aerobic',
    description: '50y, RHR 65, 65% HRR -> Target HR 135 bpm.',
    state: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'cardiac-rehab'
      },
      identification: {
        patientIdentifier: 'HRZ-7901'
      },
      cardio: {
        ageYears: 50,
        restingHeartRateBpm: 65,
        targetIntensityPct: 65,
        onBetaBlocker: 'no'
      },
      note: {
        clinicalNotes: 'Phase III aerobic endurance prescription.'
      }
    }
  },
  {
    name: 'light-rehab-beta-blocker',
    description:
      '68y on bisoprolol, RHR 58, 50% HRR -> Target 109 bpm with beta-blocker Borg RPE flag.',
    state: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'cardiac-rehab'
      },
      identification: {
        patientIdentifier: 'HRZ-7901'
      },
      cardio: {
        ageYears: 68,
        restingHeartRateBpm: 58,
        targetIntensityPct: 50,
        onBetaBlocker: 'yes'
      },
      note: {
        clinicalNotes: 'Phase III aerobic endurance prescription.'
      }
    }
  },
  {
    name: 'vigorous-tachycardic',
    description: '35y, RHR 105, 85% HRR -> vigorous zone + resting tachycardia flag.',
    state: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'cardiac-rehab'
      },
      identification: {
        patientIdentifier: 'HRZ-7901'
      },
      cardio: {
        ageYears: 35,
        restingHeartRateBpm: 105,
        targetIntensityPct: 85,
        onBetaBlocker: 'no'
      },
      note: {
        clinicalNotes: 'Phase III aerobic endurance prescription.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank HR inputs \u2014 withheld zone clearance.',
    state: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'cardiac-rehab'
      },
      identification: {
        patientIdentifier: 'HRZ-7901'
      },
      cardio: {
        ageYears: null,
        restingHeartRateBpm: null,
        targetIntensityPct: null,
        onBetaBlocker: ''
      },
      note: {
        clinicalNotes: 'Phase III aerobic endurance prescription.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'moderate-aerobic': ['vigorous-anaerobic-zone', 135],
  'light-rehab-beta-blocker': ['moderate-aerobic-zone', 109],
  'vigorous-tachycardic': ['vigorous-anaerobic-zone', 172],
  'incomplete-blank': ['', null]
};

describe('Target Heart Rate & Karvonen Training Zone Calculator scoring engine', () => {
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

describe('published cut-offs', () => {
  it('39% HRR is light', () => {
    const result = calculateGrade({
      ...blankState,
      cardio: {
        ...blankState.cardio,
        ageYears: 50,
        restingHeartRateBpm: 65,
        targetIntensityPct: 39,
        onBetaBlocker: 'no'
      }
    } as never);
    expect(result.score).toBe(107);
    expect(result.riskBand).toBe('light-recovery-rehab-zone');
    expect((result.flaggedIssues ?? []).map((f) => f.id)).toEqual([]);
  });

  it('40% HRR is moderate', () => {
    const result = calculateGrade({
      ...blankState,
      cardio: {
        ...blankState.cardio,
        ageYears: 50,
        restingHeartRateBpm: 65,
        targetIntensityPct: 40,
        onBetaBlocker: 'no'
      }
    } as never);
    expect(result.score).toBe(108);
    expect(result.riskBand).toBe('moderate-aerobic-zone');
    expect((result.flaggedIssues ?? []).map((f) => f.id)).toEqual([]);
  });

  it('60% HRR is vigorous', () => {
    const result = calculateGrade({
      ...blankState,
      cardio: {
        ...blankState.cardio,
        ageYears: 50,
        restingHeartRateBpm: 65,
        targetIntensityPct: 60,
        onBetaBlocker: 'no'
      }
    } as never);
    expect(result.score).toBe(130);
    expect(result.riskBand).toBe('vigorous-anaerobic-zone');
    expect((result.flaggedIssues ?? []).map((f) => f.id)).toEqual([]);
  });

  it('gives no target when resting rate exceeds the predicted maximum', () => {
    const result = calculateGrade({
      ...blankState,
      cardio: {
        ...blankState.cardio,
        ageYears: 80,
        restingHeartRateBpm: 155,
        targetIntensityPct: 60,
        onBetaBlocker: 'no'
      }
    } as never);
    expect(result.score).toBe(null);
    expect(result.riskBand).toBe('');
    expect((result.flaggedIssues ?? []).map((f) => f.id)).toEqual([
      'F-KARV-TACH-001',
      'F-KARV-INPUT-001'
    ]);
  });
});

describe('audit 2026-12-31 cases', () => {
  const cases = [
    {
      name: 'intensity-over-100',
      state: {
        context: {
          clinicianName: 'PT M. Davies',
          clinicianRole: 'other',
          assessedAt: '2026-08-22T09:00',
          careSetting: 'cardiac-rehab'
        },
        identification: {
          patientIdentifier: 'HRZ-7901'
        },
        cardio: {
          ageYears: 50,
          restingHeartRateBpm: 65,
          targetIntensityPct: 110,
          onBetaBlocker: 'no'
        },
        note: {
          clinicalNotes: 'Phase III aerobic endurance prescription.'
        }
      },
      expect: {
        riskBand: ''
      },
      flags: ['F-KARV-INPUT-001'],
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
