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
  vaers: {
    lifeThreateningOrDeath: '',
    hospitalizationOrDisability: '',
    erOrDoctorVisit: '',
    vaccineLotRecorded: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'non-serious-0',
    description: 'Expected mild soreness, lot recorded.',
    state: {
      context: {
        clinicianName: 'Pharm D. Chen',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'vaccination-clinic'
      },
      identification: {
        patientIdentifier: 'VAX-6401'
      },
      vaers: {
        lifeThreateningOrDeath: 'no',
        hospitalizationOrDisability: 'no',
        erOrDoctorVisit: 'no',
        vaccineLotRecorded: 'yes'
      },
      note: {
        clinicalNotes: 'Mild deltoid soreness resolving within 24 hours; lot #EL3248.'
      }
    }
  },
  {
    name: 'standard-ed-visit-2',
    description: 'Required ED review for urticaria without anaphylaxis.',
    state: {
      context: {
        clinicianName: 'Pharm D. Chen',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'vaccination-clinic'
      },
      identification: {
        patientIdentifier: 'VAX-6401'
      },
      vaers: {
        lifeThreateningOrDeath: 'no',
        hospitalizationOrDisability: 'no',
        erOrDoctorVisit: 'yes',
        vaccineLotRecorded: 'yes'
      },
      note: {
        clinicalNotes: 'Mild deltoid soreness resolving within 24 hours; lot #EL3248.'
      }
    }
  },
  {
    name: 'urgent-serious-missing-lot-12',
    description:
      'Anaphylaxis + hospitalization + missing lot number -> urgent VAERS + traceability flag.',
    state: {
      context: {
        clinicianName: 'Pharm D. Chen',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'vaccination-clinic'
      },
      identification: {
        patientIdentifier: 'VAX-6401'
      },
      vaers: {
        lifeThreateningOrDeath: 'yes',
        hospitalizationOrDisability: 'yes',
        erOrDoctorVisit: 'yes',
        vaccineLotRecorded: 'no'
      },
      note: {
        clinicalNotes: 'Mild deltoid soreness resolving within 24 hours; lot #EL3248.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank VAERS form \u2014 withheld non-serious clearance.',
    state: {
      context: {
        clinicianName: 'Pharm D. Chen',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'vaccination-clinic'
      },
      identification: {
        patientIdentifier: 'VAX-6401'
      },
      vaers: {
        lifeThreateningOrDeath: '',
        hospitalizationOrDisability: '',
        erOrDoctorVisit: '',
        vaccineLotRecorded: ''
      },
      note: {
        clinicalNotes: 'Mild deltoid soreness resolving within 24 hours; lot #EL3248.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'non-serious-0': ['', null],
  'standard-ed-visit-2': ['standard-vaers-report', 2],
  'urgent-serious-missing-lot-12': ['mandatory-urgent-vaers-report', 12],
  'incomplete-blank': ['', null]
};

describe('US CDC/FDA VAERS Vaccine Adverse Event Report scoring engine', () => {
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
      name: 'non-serious-0',
      state: {
        context: {
          clinicianName: 'Pharm D. Chen',
          clinicianRole: 'other',
          assessedAt: '2026-08-22T13:00',
          careSetting: 'vaccination-clinic'
        },
        identification: {
          patientIdentifier: 'VAX-6401'
        },
        vaers: {
          lifeThreateningOrDeath: 'no',
          hospitalizationOrDisability: 'no',
          erOrDoctorVisit: 'no',
          vaccineLotRecorded: 'yes',
          reportableTableEvent: 'no'
        },
        note: {
          clinicalNotes: 'Mild deltoid soreness resolving within 24 hours; lot #EL3248.'
        }
      },
      expect: {
        riskBand: 'non-serious-local-reaction'
      },
      flags: [],
      noflags: ['F-VAERS-RPT-001']
    },
    {
      name: 'standard-ed-visit-2',
      state: {
        context: {
          clinicianName: 'Pharm D. Chen',
          clinicianRole: 'other',
          assessedAt: '2026-08-22T13:00',
          careSetting: 'vaccination-clinic'
        },
        identification: {
          patientIdentifier: 'VAX-6401'
        },
        vaers: {
          lifeThreateningOrDeath: 'no',
          hospitalizationOrDisability: 'no',
          erOrDoctorVisit: 'yes',
          vaccineLotRecorded: 'yes',
          reportableTableEvent: 'no'
        },
        note: {
          clinicalNotes: 'Mild deltoid soreness resolving within 24 hours; lot #EL3248.'
        }
      },
      expect: {
        riskBand: 'standard-vaers-report'
      },
      flags: [],
      noflags: []
    },
    {
      name: 'urgent-serious-missing-lot-12',
      state: {
        context: {
          clinicianName: 'Pharm D. Chen',
          clinicianRole: 'other',
          assessedAt: '2026-08-22T13:00',
          careSetting: 'vaccination-clinic'
        },
        identification: {
          patientIdentifier: 'VAX-6401'
        },
        vaers: {
          lifeThreateningOrDeath: 'yes',
          hospitalizationOrDisability: 'yes',
          erOrDoctorVisit: 'yes',
          vaccineLotRecorded: 'no',
          reportableTableEvent: 'no'
        },
        note: {
          clinicalNotes: 'Mild deltoid soreness resolving within 24 hours; lot #EL3248.'
        }
      },
      expect: {
        riskBand: 'mandatory-urgent-vaers-report'
      },
      flags: [],
      noflags: []
    },
    {
      name: 'table-event-only',
      state: {
        context: {
          clinicianName: 'Pharm D. Chen',
          clinicianRole: 'other',
          assessedAt: '2026-08-22T13:00',
          careSetting: 'vaccination-clinic'
        },
        identification: {
          patientIdentifier: 'VAX-6401'
        },
        vaers: {
          lifeThreateningOrDeath: 'no',
          hospitalizationOrDisability: 'no',
          erOrDoctorVisit: 'no',
          vaccineLotRecorded: 'yes',
          reportableTableEvent: 'yes'
        },
        note: {
          clinicalNotes: 'Mild deltoid soreness resolving within 24 hours; lot #EL3248.'
        }
      },
      expect: {
        riskBand: 'standard-vaers-report'
      },
      flags: ['F-VAERS-RPT-001'],
      noflags: []
    },
    {
      name: 'table-question-unanswered',
      state: {
        context: {
          clinicianName: 'Pharm D. Chen',
          clinicianRole: 'other',
          assessedAt: '2026-08-22T13:00',
          careSetting: 'vaccination-clinic'
        },
        identification: {
          patientIdentifier: 'VAX-6401'
        },
        vaers: {
          lifeThreateningOrDeath: 'no',
          hospitalizationOrDisability: 'no',
          erOrDoctorVisit: 'no',
          vaccineLotRecorded: 'yes',
          reportableTableEvent: ''
        },
        note: {
          clinicalNotes: 'Mild deltoid soreness resolving within 24 hours; lot #EL3248.'
        }
      },
      expect: {
        riskBand: '',
        complete: false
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
