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
  wound: {
    npiapStage: '',
    lengthXWidth: '',
    exudateAmount: '',
    tissueType: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'mild-cat1-2',
    description: 'Category 1, PUSH 2 \u2014 healing wound.',
    state: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'tissue-viability'
      },
      identification: {
        patientIdentifier: 'WND-6101'
      },
      wound: {
        npiapStage: 'category-1',
        lengthXWidth: '1',
        exudateAmount: '0',
        tissueType: '1'
      },
      note: {
        clinicalNotes: 'Healing superficial sacral erythema.'
      }
    }
  },
  {
    name: 'moderate-cat2-6',
    description: 'Category 2, area 3, light exudate, granulation -> PUSH 6.',
    state: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'tissue-viability'
      },
      identification: {
        patientIdentifier: 'WND-6101'
      },
      wound: {
        npiapStage: 'category-2',
        lengthXWidth: '3',
        exudateAmount: '1',
        tissueType: '2'
      },
      note: {
        clinicalNotes: 'Healing superficial sacral erythema.'
      }
    }
  },
  {
    name: 'severe-cat3-11',
    description: 'Category 3, area 6, moderate exudate, slough -> PUSH 11 + reportable incident.',
    state: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'tissue-viability'
      },
      identification: {
        patientIdentifier: 'WND-6101'
      },
      wound: {
        npiapStage: 'category-3',
        lengthXWidth: '6',
        exudateAmount: '2',
        tissueType: '3'
      },
      note: {
        clinicalNotes: 'Healing superficial sacral erythema.'
      }
    }
  },
  {
    name: 'severe-cat4-15',
    description: 'Category 4, area 8, heavy exudate, necrotic -> PUSH 15.',
    state: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'tissue-viability'
      },
      identification: {
        patientIdentifier: 'WND-6101'
      },
      wound: {
        npiapStage: 'category-4',
        lengthXWidth: '8',
        exudateAmount: '3',
        tissueType: '4'
      },
      note: {
        clinicalNotes: 'Healing superficial sacral erythema.'
      }
    }
  },
  {
    name: 'severe-unstageable-17',
    description: 'Unstageable, area 10, heavy exudate, necrotic eschar -> PUSH 17.',
    state: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'tissue-viability'
      },
      identification: {
        patientIdentifier: 'WND-6101'
      },
      wound: {
        npiapStage: 'unstageable',
        lengthXWidth: '10',
        exudateAmount: '3',
        tissueType: '4'
      },
      note: {
        clinicalNotes: 'Healing superficial sacral erythema.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank wound staging \u2014 withheld healing clearance.',
    state: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'tissue-viability'
      },
      identification: {
        patientIdentifier: 'WND-6101'
      },
      wound: {
        npiapStage: '',
        lengthXWidth: '',
        exudateAmount: '',
        tissueType: ''
      },
      note: {
        clinicalNotes: 'Healing superficial sacral erythema.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'mild-cat1-2': ['mild-or-healing-wound', 2],
  'moderate-cat2-6': ['moderate-wound-active-care', 6],
  'severe-cat3-11': ['severe-complex-wound', 11],
  'severe-cat4-15': ['severe-complex-wound', 15],
  'severe-unstageable-17': ['severe-complex-wound', 17],
  'incomplete-blank': ['', null]
};

describe('Pressure Ulcer Staging (NPIAP/EPUAP) & PUSH 3.0 Tool scoring engine', () => {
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
      name: 'area-sub-score-2',
      state: {
        context: {
          clinicianName: 'RN K. Morris',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T10:00',
          careSetting: 'tissue-viability'
        },
        identification: {
          patientIdentifier: 'WND-6101'
        },
        wound: {
          npiapStage: 'category-1',
          lengthXWidth: '2',
          exudateAmount: '1',
          tissueType: '2'
        },
        note: {
          clinicalNotes: 'Healing superficial sacral erythema.'
        }
      },
      expect: {
        score: 5,
        riskBand: 'moderate-wound-active-care'
      },
      flags: [],
      noflags: []
    },
    {
      name: 'area-sub-score-4',
      state: {
        context: {
          clinicianName: 'RN K. Morris',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T10:00',
          careSetting: 'tissue-viability'
        },
        identification: {
          patientIdentifier: 'WND-6101'
        },
        wound: {
          npiapStage: 'category-1',
          lengthXWidth: '4',
          exudateAmount: '1',
          tissueType: '2'
        },
        note: {
          clinicalNotes: 'Healing superficial sacral erythema.'
        }
      },
      expect: {
        score: 7,
        riskBand: 'moderate-wound-active-care'
      },
      flags: [],
      noflags: []
    },
    {
      name: 'area-sub-score-5',
      state: {
        context: {
          clinicianName: 'RN K. Morris',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T10:00',
          careSetting: 'tissue-viability'
        },
        identification: {
          patientIdentifier: 'WND-6101'
        },
        wound: {
          npiapStage: 'category-1',
          lengthXWidth: '5',
          exudateAmount: '1',
          tissueType: '2'
        },
        note: {
          clinicalNotes: 'Healing superficial sacral erythema.'
        }
      },
      expect: {
        score: 8,
        riskBand: 'moderate-wound-active-care'
      },
      flags: [],
      noflags: []
    },
    {
      name: 'area-sub-score-7',
      state: {
        context: {
          clinicianName: 'RN K. Morris',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T10:00',
          careSetting: 'tissue-viability'
        },
        identification: {
          patientIdentifier: 'WND-6101'
        },
        wound: {
          npiapStage: 'category-1',
          lengthXWidth: '7',
          exudateAmount: '1',
          tissueType: '2'
        },
        note: {
          clinicalNotes: 'Healing superficial sacral erythema.'
        }
      },
      expect: {
        score: 10,
        riskBand: 'moderate-wound-active-care'
      },
      flags: [],
      noflags: []
    },
    {
      name: 'area-sub-score-9',
      state: {
        context: {
          clinicianName: 'RN K. Morris',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T10:00',
          careSetting: 'tissue-viability'
        },
        identification: {
          patientIdentifier: 'WND-6101'
        },
        wound: {
          npiapStage: 'category-1',
          lengthXWidth: '9',
          exudateAmount: '1',
          tissueType: '2'
        },
        note: {
          clinicalNotes: 'Healing superficial sacral erythema.'
        }
      },
      expect: {
        score: 12,
        riskBand: 'severe-complex-wound'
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
