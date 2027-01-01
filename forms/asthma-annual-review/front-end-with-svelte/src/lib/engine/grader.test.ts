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
  control: {
    rcpDifficultySleeping: '',
    rcpDaytimeSymptoms: '',
    rcpActivityInterference: ''
  },
  risk: {
    sabaOveruse: '',
    oralSteroidCourses: '',
    edOrHospitalAdmission: ''
  },
  care: {
    inhalerTechniqueSatisfactory: '',
    actionPlanCurrent: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'well-controlled',
    description: 'Zero RCP symptoms, no exacerbations, good inhaler technique and current PAAP.',
    state: {
      context: {
        clinicianName: 'Nurse R. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7101'
      },
      control: {
        rcpDifficultySleeping: 'no',
        rcpDaytimeSymptoms: 'no',
        rcpActivityInterference: 'no'
      },
      risk: {
        sabaOveruse: 'no',
        oralSteroidCourses: 'none',
        edOrHospitalAdmission: 'no'
      },
      care: {
        inhalerTechniqueSatisfactory: 'yes',
        actionPlanCurrent: 'yes'
      },
      note: {
        clinicalNotes: 'Stable on low-dose MART.'
      }
    }
  },
  {
    name: 'partially-controlled-gaps',
    description: 'Daytime symptoms, 1 OCS course, and missing PAAP \u2014 partially controlled.',
    state: {
      context: {
        clinicianName: 'Nurse R. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7101'
      },
      control: {
        rcpDifficultySleeping: 'no',
        rcpDaytimeSymptoms: 'yes',
        rcpActivityInterference: 'no'
      },
      risk: {
        sabaOveruse: 'no',
        oralSteroidCourses: 'one',
        edOrHospitalAdmission: 'no'
      },
      care: {
        inhalerTechniqueSatisfactory: 'no',
        actionPlanCurrent: 'no'
      },
      note: {
        clinicalNotes: 'Stable on low-dose MART.'
      }
    }
  },
  {
    name: 'high-risk-severe',
    description:
      'All 3 RCP symptoms, SABA overuse, >=2 OCS courses, and ED admission \u2014 high-risk uncontrolled.',
    state: {
      context: {
        clinicianName: 'Nurse R. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7101'
      },
      control: {
        rcpDifficultySleeping: 'yes',
        rcpDaytimeSymptoms: 'yes',
        rcpActivityInterference: 'yes'
      },
      risk: {
        sabaOveruse: 'yes',
        oralSteroidCourses: 'two-or-more',
        edOrHospitalAdmission: 'yes'
      },
      care: {
        inhalerTechniqueSatisfactory: 'no',
        actionPlanCurrent: 'no'
      },
      note: {
        clinicalNotes: 'Stable on low-dose MART.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Unanswered control and risk questions \u2014 withheld band.',
    state: {
      context: {
        clinicianName: 'Nurse R. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7101'
      },
      control: {
        rcpDifficultySleeping: '',
        rcpDaytimeSymptoms: '',
        rcpActivityInterference: ''
      },
      risk: {
        sabaOveruse: '',
        oralSteroidCourses: '',
        edOrHospitalAdmission: ''
      },
      care: {
        inhalerTechniqueSatisfactory: '',
        actionPlanCurrent: ''
      },
      note: {
        clinicalNotes: 'Stable on low-dose MART.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'well-controlled': ['well-controlled', 0],
  'partially-controlled-gaps': ['high-risk-uncontrolled', 4],
  'high-risk-severe': ['high-risk-uncontrolled', 13],
  'incomplete-blank': ['', null]
};

describe('Asthma Annual Review scoring engine', () => {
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
      name: 'one-steroid-course',
      state: {
        context: {
          clinicianName: 'Nurse R. Green',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T10:00',
          careSetting: 'primary-care'
        },
        identification: {
          patientIdentifier: 'NHS-7101'
        },
        control: {
          rcpDifficultySleeping: 'no',
          rcpDaytimeSymptoms: 'no',
          rcpActivityInterference: 'no'
        },
        risk: {
          sabaOveruse: 'no',
          oralSteroidCourses: 'one',
          edOrHospitalAdmission: 'no'
        },
        care: {
          inhalerTechniqueSatisfactory: 'yes',
          actionPlanCurrent: 'yes'
        },
        note: {
          clinicalNotes: 'Stable on low-dose MART.'
        }
      },
      expect: {
        riskBand: 'high-risk-uncontrolled',
        score: 1
      },
      flags: ['F-ASTHMA-EXAC-002'],
      noflags: []
    },
    {
      name: 'night-waking-only',
      state: {
        context: {
          clinicianName: 'Nurse R. Green',
          clinicianRole: 'nurse-practitioner',
          assessedAt: '2026-08-22T10:00',
          careSetting: 'primary-care'
        },
        identification: {
          patientIdentifier: 'NHS-7101'
        },
        control: {
          rcpDifficultySleeping: 'yes',
          rcpDaytimeSymptoms: 'no',
          rcpActivityInterference: 'no'
        },
        risk: {
          sabaOveruse: 'no',
          oralSteroidCourses: 'none',
          edOrHospitalAdmission: 'no'
        },
        care: {
          inhalerTechniqueSatisfactory: 'yes',
          actionPlanCurrent: 'yes'
        },
        note: {
          clinicalNotes: 'Stable on low-dose MART.'
        }
      },
      expect: {
        riskBand: 'partially-controlled',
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
