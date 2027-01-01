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
  smoking: {
    ageYears: null,
    cigarettesPerDay: null,
    yearsSmoked: null,
    yearsSinceQuit: null,
    smokingStatus: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'never-smoker',
    description: '45y never smoker -> 0 pack-years.',
    state: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'SMK-8101'
      },
      smoking: {
        ageYears: 45,
        cigarettesPerDay: 0,
        yearsSmoked: 0,
        yearsSinceQuit: 0,
        smokingStatus: 'never'
      },
      note: {
        clinicalNotes: 'Lifelong non-smoker.'
      }
    }
  },
  {
    name: 'moderate-current-42y',
    description:
      '42y current smoker, 15/day \u00d7 20y = 15 pack-years (below age 50; cessation flag).',
    state: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'SMK-8101'
      },
      smoking: {
        ageYears: 42,
        cigarettesPerDay: 15,
        yearsSmoked: 20,
        yearsSinceQuit: 0,
        smokingStatus: 'current'
      },
      note: {
        clinicalNotes: 'Lifelong non-smoker.'
      }
    }
  },
  {
    name: 'ldct-eligible-current',
    description:
      '62y current smoker, 20/day \u00d7 35y = 35 pack-years -> LDCT eligible + cessation.',
    state: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'SMK-8101'
      },
      smoking: {
        ageYears: 62,
        cigarettesPerDay: 20,
        yearsSmoked: 35,
        yearsSinceQuit: 0,
        smokingStatus: 'current'
      },
      note: {
        clinicalNotes: 'Lifelong non-smoker.'
      }
    }
  },
  {
    name: 'ldct-eligible-former',
    description: '60y former smoker, quit 8 years ago, 25 pack-years -> LDCT eligible.',
    state: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'SMK-8101'
      },
      smoking: {
        ageYears: 60,
        cigarettesPerDay: 20,
        yearsSmoked: 25,
        yearsSinceQuit: 8,
        smokingStatus: 'former'
      },
      note: {
        clinicalNotes: 'Lifelong non-smoker.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank smoking history \u2014 withheld low-exposure clearance.',
    state: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'SMK-8101'
      },
      smoking: {
        ageYears: null,
        cigarettesPerDay: null,
        yearsSmoked: null,
        yearsSinceQuit: null,
        smokingStatus: ''
      },
      note: {
        clinicalNotes: 'Lifelong non-smoker.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'never-smoker': ['low-or-no-exposure', 0],
  'moderate-current-42y': ['moderate-heavy-exposure', 15],
  'ldct-eligible-current': ['ldct-screening-eligible', 35],
  'ldct-eligible-former': ['ldct-screening-eligible', 25],
  'incomplete-blank': ['', null]
};

describe('Smoking Pack-Years & Lung Cancer Screening Eligibility Calculator scoring engine', () => {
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
      name: 'just-under-twenty',
      state: {
        context: {
          clinicianName: 'RN S. Green',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T10:30',
          careSetting: 'primary-care'
        },
        identification: {
          patientIdentifier: 'SMK-8101'
        },
        smoking: {
          ageYears: 62,
          cigarettesPerDay: 19,
          yearsSmoked: 21,
          yearsSinceQuit: 0,
          smokingStatus: 'current'
        },
        note: {
          clinicalNotes: 'Lifelong non-smoker.'
        }
      },
      expect: {
        riskBand: 'moderate-heavy-exposure',
        score: 19.9
      },
      flags: [],
      noflags: []
    },
    {
      name: 'never-with-amounts',
      state: {
        context: {
          clinicianName: 'RN S. Green',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T10:30',
          careSetting: 'primary-care'
        },
        identification: {
          patientIdentifier: 'SMK-8101'
        },
        smoking: {
          ageYears: 45,
          cigarettesPerDay: 20,
          yearsSmoked: 30,
          yearsSinceQuit: 0,
          smokingStatus: 'never'
        },
        note: {
          clinicalNotes: 'Lifelong non-smoker.'
        }
      },
      expect: {
        riskBand: ''
      },
      flags: ['F-SMK-CONTRA-001'],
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
