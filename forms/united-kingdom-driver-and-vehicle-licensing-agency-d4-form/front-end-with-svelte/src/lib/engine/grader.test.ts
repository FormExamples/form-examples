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
  d4: {
    visionStandardMet: '',
    neurologicalClear: '',
    cardiacBpClear: '',
    sleepApnoeaControlled: '',
    psychiatricSubstanceClear: '',
    musculoskeletalClear: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'meets-group2',
    description: 'All six D4 sections clear \u2014 meets Group 2 vocational driving standards.',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'occupational-health'
      },
      identification: {
        patientIdentifier: 'DVLA-6301'
      },
      d4: {
        visionStandardMet: 'yes',
        neurologicalClear: 'yes',
        cardiacBpClear: 'yes',
        sleepApnoeaControlled: 'yes',
        psychiatricSubstanceClear: 'yes',
        musculoskeletalClear: 'yes'
      },
      note: {
        clinicalNotes: 'Full Group 2 D4 examination normal; BP 126/78 mmHg.'
      }
    }
  },
  {
    name: 'msk-assessment-needed',
    description:
      'All major medical sections clear, minor MSK limitation requiring DVLA assessment.',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'occupational-health'
      },
      identification: {
        patientIdentifier: 'DVLA-6301'
      },
      d4: {
        visionStandardMet: 'yes',
        neurologicalClear: 'yes',
        cardiacBpClear: 'yes',
        sleepApnoeaControlled: 'yes',
        psychiatricSubstanceClear: 'yes',
        musculoskeletalClear: 'no'
      },
      note: {
        clinicalNotes: 'Full Group 2 D4 examination normal; BP 126/78 mmHg.'
      }
    }
  },
  {
    name: 'unfit-multiple-flags',
    description:
      'Fails vision, neurology, cardiac, untreated OSA, and psychiatric checks \u2014 refer to DVLA / must not drive.',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'occupational-health'
      },
      identification: {
        patientIdentifier: 'DVLA-6301'
      },
      d4: {
        visionStandardMet: 'no',
        neurologicalClear: 'no',
        cardiacBpClear: 'no',
        sleepApnoeaControlled: 'no',
        psychiatricSubstanceClear: 'no',
        musculoskeletalClear: 'yes'
      },
      note: {
        clinicalNotes: 'Full Group 2 D4 examination normal; BP 126/78 mmHg.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All six D4 sections blank \u2014 withheld Group 2 fitness clearance.',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'occupational-health'
      },
      identification: {
        patientIdentifier: 'DVLA-6301'
      },
      d4: {
        visionStandardMet: '',
        neurologicalClear: '',
        cardiacBpClear: '',
        sleepApnoeaControlled: '',
        psychiatricSubstanceClear: '',
        musculoskeletalClear: ''
      },
      note: {
        clinicalNotes: 'Full Group 2 D4 examination normal; BP 126/78 mmHg.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'meets-group2': ['', null],
  'msk-assessment-needed': ['dvla-assessment-required', 1],
  'unfit-multiple-flags': ['refer-dvla-do-not-drive-group2', 15],
  'incomplete-blank': ['', null]
};

describe('UK DVLA D4 Form — Group 2 (Lorry/Bus) Medical Examination scoring engine', () => {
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
      name: 'diabetes-standard-not-met',
      state: {
        context: {
          clinicianName: 'Dr P. Hughes',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T09:00',
          careSetting: 'occupational-health'
        },
        identification: {
          patientIdentifier: 'DVLA-6301'
        },
        d4: {
          visionStandardMet: 'yes',
          neurologicalClear: 'yes',
          cardiacBpClear: 'yes',
          sleepApnoeaControlled: 'yes',
          psychiatricSubstanceClear: 'yes',
          musculoskeletalClear: 'yes',
          diabetesStatus: 'standard-not-met'
        },
        note: {
          clinicalNotes: 'Full Group 2 D4 examination normal; BP 126/78 mmHg.'
        }
      },
      expect: {
        riskBand: 'refer-dvla-do-not-drive-group2',
        score: 3
      },
      flags: ['F-D4-DIAB-001', 'F-D4-UNFIT-001'],
      noflags: []
    },
    {
      name: 'insulin-meets-standard',
      state: {
        context: {
          clinicianName: 'Dr P. Hughes',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T09:00',
          careSetting: 'occupational-health'
        },
        identification: {
          patientIdentifier: 'DVLA-6301'
        },
        d4: {
          visionStandardMet: 'yes',
          neurologicalClear: 'yes',
          cardiacBpClear: 'yes',
          sleepApnoeaControlled: 'yes',
          psychiatricSubstanceClear: 'yes',
          musculoskeletalClear: 'yes',
          diabetesStatus: 'insulin-or-hypo-risk'
        },
        note: {
          clinicalNotes: 'Full Group 2 D4 examination normal; BP 126/78 mmHg.'
        }
      },
      expect: {
        riskBand: 'dvla-assessment-required',
        score: 1
      },
      flags: ['F-D4-DIAB-002'],
      noflags: []
    },
    {
      name: 'metformin-only',
      state: {
        context: {
          clinicianName: 'Dr P. Hughes',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T09:00',
          careSetting: 'occupational-health'
        },
        identification: {
          patientIdentifier: 'DVLA-6301'
        },
        d4: {
          visionStandardMet: 'yes',
          neurologicalClear: 'yes',
          cardiacBpClear: 'yes',
          sleepApnoeaControlled: 'yes',
          psychiatricSubstanceClear: 'yes',
          musculoskeletalClear: 'yes',
          diabetesStatus: 'other-medication'
        },
        note: {
          clinicalNotes: 'Full Group 2 D4 examination normal; BP 126/78 mmHg.'
        }
      },
      expect: {
        riskBand: 'dvla-assessment-required',
        score: 1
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
