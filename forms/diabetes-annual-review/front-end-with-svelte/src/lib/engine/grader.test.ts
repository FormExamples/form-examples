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
  glycaemia: {
    hba1cBand: '',
    severeHypoglycaemia: ''
  },
  cardiorenal: {
    bpControlled: '',
    albuminuriaPresent: ''
  },
  screening: {
    footRiskStatus: '',
    retinalScreeningCurrent: '',
    lipidsAndStatinReviewed: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'on-target',
    description: 'HbA1c on target, normotensive, low foot risk, all screenings current.',
    state: {
      context: {
        clinicianName: 'Dr K. Mensah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7201'
      },
      glycaemia: {
        hba1cBand: 'at-target',
        severeHypoglycaemia: 'no'
      },
      cardiorenal: {
        bpControlled: 'yes',
        albuminuriaPresent: 'no'
      },
      screening: {
        footRiskStatus: 'low',
        retinalScreeningCurrent: 'yes',
        lipidsAndStatinReviewed: 'yes'
      },
      note: {
        clinicalNotes: 'All 8 care processes completed.'
      }
    }
  },
  {
    name: 'needs-intensification',
    description:
      'HbA1c 59-75, BP uncontrolled, and moderate foot risk \u2014 needs intensification (score 4).',
    state: {
      context: {
        clinicianName: 'Dr K. Mensah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7201'
      },
      glycaemia: {
        hba1cBand: '59-75',
        severeHypoglycaemia: 'no'
      },
      cardiorenal: {
        bpControlled: 'no',
        albuminuriaPresent: 'no'
      },
      screening: {
        footRiskStatus: 'high-moderate',
        retinalScreeningCurrent: 'yes',
        lipidsAndStatinReviewed: 'yes'
      },
      note: {
        clinicalNotes: 'All 8 care processes completed.'
      }
    }
  },
  {
    name: 'high-risk-ulcer-hypo',
    description:
      'HbA1c >75, severe hypoglycaemia, active foot ulcer, albuminuria \u2014 urgent MDT review.',
    state: {
      context: {
        clinicianName: 'Dr K. Mensah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7201'
      },
      glycaemia: {
        hba1cBand: 'over-75',
        severeHypoglycaemia: 'yes'
      },
      cardiorenal: {
        bpControlled: 'no',
        albuminuriaPresent: 'yes'
      },
      screening: {
        footRiskStatus: 'active-ulcer',
        retinalScreeningCurrent: 'no',
        lipidsAndStatinReviewed: 'no'
      },
      note: {
        clinicalNotes: 'All 8 care processes completed.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Unanswered fields \u2014 withheld on-target classification.',
    state: {
      context: {
        clinicianName: 'Dr K. Mensah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7201'
      },
      glycaemia: {
        hba1cBand: '',
        severeHypoglycaemia: ''
      },
      cardiorenal: {
        bpControlled: '',
        albuminuriaPresent: ''
      },
      screening: {
        footRiskStatus: '',
        retinalScreeningCurrent: '',
        lipidsAndStatinReviewed: ''
      },
      note: {
        clinicalNotes: 'All 8 care processes completed.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'on-target': ['on-target', 0],
  'needs-intensification': ['needs-intensification', 4],
  'high-risk-ulcer-hypo': ['high-risk-urgent-review', 15],
  'incomplete-blank': ['', null]
};

describe('Diabetes Annual Review scoring engine', () => {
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
      name: 'bp-above-target-only',
      state: {
        context: {
          clinicianName: 'Dr K. Mensah',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T11:00',
          careSetting: 'primary-care'
        },
        identification: {
          patientIdentifier: 'NHS-7201'
        },
        glycaemia: {
          hba1cBand: 'at-target',
          severeHypoglycaemia: 'no'
        },
        cardiorenal: {
          bpControlled: 'no',
          albuminuriaPresent: 'no'
        },
        screening: {
          footRiskStatus: 'low',
          retinalScreeningCurrent: 'yes',
          lipidsAndStatinReviewed: 'yes'
        },
        note: {
          clinicalNotes: 'All 8 care processes completed.'
        }
      },
      expect: {
        riskBand: 'needs-intensification',
        score: 1
      },
      flags: [],
      noflags: []
    },
    {
      name: 'active-ulcer-only',
      state: {
        context: {
          clinicianName: 'Dr K. Mensah',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T11:00',
          careSetting: 'primary-care'
        },
        identification: {
          patientIdentifier: 'NHS-7201'
        },
        glycaemia: {
          hba1cBand: 'at-target',
          severeHypoglycaemia: 'no'
        },
        cardiorenal: {
          bpControlled: 'yes',
          albuminuriaPresent: 'no'
        },
        screening: {
          footRiskStatus: 'active-ulcer',
          retinalScreeningCurrent: 'yes',
          lipidsAndStatinReviewed: 'yes'
        },
        note: {
          clinicalNotes: 'All 8 care processes completed.'
        }
      },
      expect: {
        riskBand: 'high-risk-urgent-review',
        score: 4
      },
      flags: ['F-DM-FOOT-001'],
      noflags: []
    },
    {
      name: 'severe-hypo-only',
      state: {
        context: {
          clinicianName: 'Dr K. Mensah',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T11:00',
          careSetting: 'primary-care'
        },
        identification: {
          patientIdentifier: 'NHS-7201'
        },
        glycaemia: {
          hba1cBand: 'at-target',
          severeHypoglycaemia: 'yes'
        },
        cardiorenal: {
          bpControlled: 'yes',
          albuminuriaPresent: 'no'
        },
        screening: {
          footRiskStatus: 'low',
          retinalScreeningCurrent: 'yes',
          lipidsAndStatinReviewed: 'yes'
        },
        note: {
          clinicalNotes: 'All 8 care processes completed.'
        }
      },
      expect: {
        riskBand: 'high-risk-urgent-review',
        score: 3
      },
      flags: ['F-DM-HYPO-001'],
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
