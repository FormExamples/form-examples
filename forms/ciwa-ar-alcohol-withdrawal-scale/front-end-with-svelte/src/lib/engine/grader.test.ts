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
  ciwa: {
    nauseaVomiting: '',
    tremor: '',
    paroxysmalSweats: '',
    anxiety: '',
    agitation: '',
    tactileDisturbances: '',
    auditoryDisturbances: '',
    visualDisturbances: '',
    headache: '',
    orientation: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'mild-0',
    description: 'No withdrawal symptoms \u2014 CIWA-Ar 0.',
    state: {
      context: {
        clinicianName: 'Nurse J. Morgan',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'acute-medical-unit'
      },
      identification: {
        patientIdentifier: 'AW-1101'
      },
      ciwa: {
        nauseaVomiting: '0',
        tremor: '0',
        paroxysmalSweats: '0',
        anxiety: '0',
        agitation: '0',
        tactileDisturbances: '0',
        auditoryDisturbances: '0',
        visualDisturbances: '0',
        headache: '0',
        orientation: '0'
      },
      note: {
        clinicalNotes: 'Calm and oriented.'
      }
    }
  },
  {
    name: 'moderate-15',
    description: 'Moderate tremor, anxiety, agitation, and disorientation >2d \u2014 CIWA-Ar 15.',
    state: {
      context: {
        clinicianName: 'Nurse J. Morgan',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'acute-medical-unit'
      },
      identification: {
        patientIdentifier: 'AW-1101'
      },
      ciwa: {
        nauseaVomiting: '0',
        tremor: '4',
        paroxysmalSweats: '0',
        anxiety: '4',
        agitation: '4',
        tactileDisturbances: '0',
        auditoryDisturbances: '0',
        visualDisturbances: '0',
        headache: '0',
        orientation: '3'
      },
      note: {
        clinicalNotes: 'Calm and oriented.'
      }
    }
  },
  {
    name: 'moderate-all-2s-and-1',
    description: 'Mild symptoms across all 9 domains plus uncertain date \u2014 CIWA-Ar 19.',
    state: {
      context: {
        clinicianName: 'Nurse J. Morgan',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'acute-medical-unit'
      },
      identification: {
        patientIdentifier: 'AW-1101'
      },
      ciwa: {
        nauseaVomiting: '2',
        tremor: '2',
        paroxysmalSweats: '2',
        anxiety: '2',
        agitation: '2',
        tactileDisturbances: '2',
        auditoryDisturbances: '2',
        visualDisturbances: '2',
        headache: '2',
        orientation: '1'
      },
      note: {
        clinicalNotes: 'Calm and oriented.'
      }
    }
  },
  {
    name: 'severe-all-4s-and-2',
    description:
      'Moderate symptoms across all 9 domains plus date disorientation <=2d \u2014 CIWA-Ar 38.',
    state: {
      context: {
        clinicianName: 'Nurse J. Morgan',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'acute-medical-unit'
      },
      identification: {
        patientIdentifier: 'AW-1101'
      },
      ciwa: {
        nauseaVomiting: '4',
        tremor: '4',
        paroxysmalSweats: '4',
        anxiety: '4',
        agitation: '4',
        tactileDisturbances: '4',
        auditoryDisturbances: '4',
        visualDisturbances: '4',
        headache: '4',
        orientation: '2'
      },
      note: {
        clinicalNotes: 'Calm and oriented.'
      }
    }
  },
  {
    name: 'severe-max-67',
    description:
      'Severe delirium tremens with hallucinations and complete disorientation \u2014 CIWA-Ar 67.',
    state: {
      context: {
        clinicianName: 'Nurse J. Morgan',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'acute-medical-unit'
      },
      identification: {
        patientIdentifier: 'AW-1101'
      },
      ciwa: {
        nauseaVomiting: '7',
        tremor: '7',
        paroxysmalSweats: '7',
        anxiety: '7',
        agitation: '7',
        tactileDisturbances: '7',
        auditoryDisturbances: '7',
        visualDisturbances: '7',
        headache: '7',
        orientation: '4'
      },
      note: {
        clinicalNotes: 'Calm and oriented.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All 10 items blank \u2014 withheld absent/mild band.',
    state: {
      context: {
        clinicianName: 'Nurse J. Morgan',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'acute-medical-unit'
      },
      identification: {
        patientIdentifier: 'AW-1101'
      },
      ciwa: {
        nauseaVomiting: '',
        tremor: '',
        paroxysmalSweats: '',
        anxiety: '',
        agitation: '',
        tactileDisturbances: '',
        auditoryDisturbances: '',
        visualDisturbances: '',
        headache: '',
        orientation: ''
      },
      note: {
        clinicalNotes: 'Calm and oriented.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'mild-0': ['absent-or-mild', 0],
  'moderate-15': ['moderate-withdrawal', 15],
  'moderate-all-2s-and-1': ['moderate-withdrawal', 19],
  'severe-all-4s-and-2': ['severe-withdrawal', 38],
  'severe-max-67': ['severe-withdrawal', 67],
  'incomplete-blank': ['', null]
};

describe('CIWA-Ar Alcohol Withdrawal Scale scoring engine', () => {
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
      name: 'nine-items-at-3',
      state: {
        context: {
          clinicianName: 'Nurse J. Morgan',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T08:00',
          careSetting: 'acute-medical-unit'
        },
        identification: {
          patientIdentifier: 'AW-1101'
        },
        ciwa: {
          nauseaVomiting: '3',
          tremor: '3',
          paroxysmalSweats: '3',
          anxiety: '3',
          agitation: '3',
          tactileDisturbances: '3',
          auditoryDisturbances: '3',
          visualDisturbances: '3',
          headache: '3',
          orientation: '0'
        },
        note: {
          clinicalNotes: 'Calm and oriented.'
        }
      },
      expect: {
        score: 27,
        riskBand: 'severe-withdrawal'
      },
      flags: [],
      noflags: []
    },
    {
      name: 'visual-hallucinations-4',
      state: {
        context: {
          clinicianName: 'Nurse J. Morgan',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T08:00',
          careSetting: 'acute-medical-unit'
        },
        identification: {
          patientIdentifier: 'AW-1101'
        },
        ciwa: {
          nauseaVomiting: '0',
          tremor: '0',
          paroxysmalSweats: '0',
          anxiety: '0',
          agitation: '0',
          tactileDisturbances: '0',
          auditoryDisturbances: '0',
          visualDisturbances: '4',
          headache: '0',
          orientation: '0'
        },
        note: {
          clinicalNotes: 'Calm and oriented.'
        }
      },
      expect: {
        score: 4
      },
      flags: ['F-CIWA-HALLUC-001'],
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
