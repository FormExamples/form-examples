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
  mascc: {
    burdenOfIllness: '',
    noHypotension: '',
    noCopd: '',
    solidTumourOrNoFungal: '',
    noDehydrationIv: '',
    outpatientStatus: '',
    ageUnder60: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-risk-26',
    description: 'MASCC 26 \u2014 low-risk outpatient eligible.',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'acute-oncology'
      },
      identification: {
        patientIdentifier: 'MSC-1501'
      },
      mascc: {
        burdenOfIllness: 'no-or-mild',
        noHypotension: 'yes',
        noCopd: 'yes',
        solidTumourOrNoFungal: 'yes',
        noDehydrationIv: 'yes',
        outpatientStatus: 'yes',
        ageUnder60: 'yes'
      },
      note: {
        clinicalNotes: 'Well-appearing outpatient solid-tumour febrile neutropenia.'
      }
    }
  },
  {
    name: 'high-risk-19',
    description: 'MASCC 19 \u2014 moderate symptoms, inpatient, age >=60 -> inpatient IV.',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'acute-oncology'
      },
      identification: {
        patientIdentifier: 'MSC-1501'
      },
      mascc: {
        burdenOfIllness: 'moderate',
        noHypotension: 'yes',
        noCopd: 'yes',
        solidTumourOrNoFungal: 'yes',
        noDehydrationIv: 'yes',
        outpatientStatus: 'no',
        ageUnder60: 'no'
      },
      note: {
        clinicalNotes: 'Well-appearing outpatient solid-tumour febrile neutropenia.'
      }
    }
  },
  {
    name: 'very-high-risk-0',
    description:
      'MASCC 0 \u2014 moribund, hypotensive, dehydrated inpatient -> critical care outreach.',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'acute-oncology'
      },
      identification: {
        patientIdentifier: 'MSC-1501'
      },
      mascc: {
        burdenOfIllness: 'severe-or-moribund',
        noHypotension: 'no',
        noCopd: 'no',
        solidTumourOrNoFungal: 'no',
        noDehydrationIv: 'no',
        outpatientStatus: 'no',
        ageUnder60: 'no'
      },
      note: {
        clinicalNotes: 'Well-appearing outpatient solid-tumour febrile neutropenia.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank MASCC \u2014 withheld outpatient clearance.',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'acute-oncology'
      },
      identification: {
        patientIdentifier: 'MSC-1501'
      },
      mascc: {
        burdenOfIllness: '',
        noHypotension: '',
        noCopd: '',
        solidTumourOrNoFungal: '',
        noDehydrationIv: '',
        outpatientStatus: '',
        ageUnder60: ''
      },
      note: {
        clinicalNotes: 'Well-appearing outpatient solid-tumour febrile neutropenia.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-risk-26': ['low-risk-outpatient-eligible', 26],
  'high-risk-19': ['high-risk-inpatient-iv-therapy', 19],
  'very-high-risk-0': ['very-high-risk-critical-care', 0],
  'incomplete-blank': ['', null]
};

describe('MASCC Risk Index for Febrile Neutropenia scoring engine', () => {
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
      name: 'moribund-otherwise-favourable',
      state: {
        context: {
          clinicianName: 'Dr R. Adams',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T13:00',
          careSetting: 'acute-oncology'
        },
        identification: {
          patientIdentifier: 'MSC-1501'
        },
        mascc: {
          burdenOfIllness: 'severe-or-moribund',
          noHypotension: 'yes',
          noCopd: 'yes',
          solidTumourOrNoFungal: 'yes',
          noDehydrationIv: 'yes',
          outpatientStatus: 'yes',
          ageUnder60: 'yes'
        },
        note: {
          clinicalNotes: 'Well-appearing outpatient solid-tumour febrile neutropenia.'
        }
      },
      expect: {
        riskBand: 'high-risk-inpatient-iv-therapy',
        score: 21
      },
      flags: ['F-MASCC-HIGH-001'],
      noflags: []
    },
    {
      name: 'hypotensive-otherwise-favourable',
      state: {
        context: {
          clinicianName: 'Dr R. Adams',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T13:00',
          careSetting: 'acute-oncology'
        },
        identification: {
          patientIdentifier: 'MSC-1501'
        },
        mascc: {
          burdenOfIllness: 'no-or-mild',
          noHypotension: 'no',
          noCopd: 'yes',
          solidTumourOrNoFungal: 'yes',
          noDehydrationIv: 'yes',
          outpatientStatus: 'yes',
          ageUnder60: 'yes'
        },
        note: {
          clinicalNotes: 'Well-appearing outpatient solid-tumour febrile neutropenia.'
        }
      },
      expect: {
        riskBand: 'high-risk-inpatient-iv-therapy',
        score: 21
      },
      flags: ['F-MASCC-HIGH-001'],
      noflags: []
    },
    {
      name: 'incomplete-blank',
      state: {
        context: {
          clinicianName: 'Dr R. Adams',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T13:00',
          careSetting: 'acute-oncology'
        },
        identification: {
          patientIdentifier: 'MSC-1501'
        },
        mascc: {
          burdenOfIllness: '',
          noHypotension: '',
          noCopd: '',
          solidTumourOrNoFungal: '',
          noDehydrationIv: '',
          outpatientStatus: '',
          ageUnder60: ''
        },
        note: {
          clinicalNotes: 'Well-appearing outpatient solid-tumour febrile neutropenia.'
        }
      },
      expect: {},
      flags: [],
      noflags: ['F-MASCC-HIGH-001']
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
