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
    patientIdentifier: '',
    ageGroup: ''
  },
  highRisk: {
    gcsUnder15OrAms: '',
    palpableSkullFracture: '',
    basilarSkullFractureSign: ''
  },
  intermediate: {
    nonFrontalHaematoma: '',
    locFiveSecOrMore: '',
    notActingNormallyPerParent: '',
    anyLoc: '',
    historyOfVomiting: '',
    severeHeadache: '',
    severeMechanism: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'under-2-very-low-risk',
    description:
      'Child <2y with zero high- or intermediate-risk predictors \u2014 CT not recommended.',
    state: {
      context: {
        clinicianName: 'Dr K. Osei',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-9201',
        ageGroup: 'under-2'
      },
      highRisk: {
        gcsUnder15OrAms: 'no',
        palpableSkullFracture: 'no',
        basilarSkullFractureSign: ''
      },
      intermediate: {
        nonFrontalHaematoma: 'no',
        locFiveSecOrMore: 'no',
        severeMechanism: 'no',
        notActingNormallyPerParent: 'no',
        anyLoc: '',
        historyOfVomiting: '',
        severeHeadache: ''
      },
      note: {
        clinicalNotes: '14-month-old fell off low sofa, crying briefly, now playful.'
      }
    }
  },
  {
    name: 'under-2-intermediate',
    description: 'Child <2y with parietal haematoma and severe mechanism \u2014 observe vs CT.',
    state: {
      context: {
        clinicianName: 'Dr K. Osei',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-9201',
        ageGroup: 'under-2'
      },
      highRisk: {
        gcsUnder15OrAms: 'no',
        palpableSkullFracture: 'no',
        basilarSkullFractureSign: ''
      },
      intermediate: {
        nonFrontalHaematoma: 'yes',
        locFiveSecOrMore: 'yes',
        severeMechanism: 'yes',
        notActingNormallyPerParent: 'yes',
        anyLoc: '',
        historyOfVomiting: '',
        severeHeadache: ''
      },
      note: {
        clinicalNotes: '14-month-old fell off low sofa, crying briefly, now playful.'
      }
    }
  },
  {
    name: 'under-2-high-risk',
    description: 'Child <2y with somnolence and palpable skull fracture \u2014 CT recommended.',
    state: {
      context: {
        clinicianName: 'Dr K. Osei',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-9201',
        ageGroup: 'under-2'
      },
      highRisk: {
        gcsUnder15OrAms: 'yes',
        palpableSkullFracture: 'yes',
        basilarSkullFractureSign: ''
      },
      intermediate: {
        nonFrontalHaematoma: 'no',
        locFiveSecOrMore: 'no',
        severeMechanism: 'no',
        notActingNormallyPerParent: 'no',
        anyLoc: '',
        historyOfVomiting: '',
        severeHeadache: ''
      },
      note: {
        clinicalNotes: '14-month-old fell off low sofa, crying briefly, now playful.'
      }
    }
  },
  {
    name: 'two-plus-very-low-risk',
    description: 'Child >=2y with zero predictors \u2014 CT not recommended.',
    state: {
      context: {
        clinicianName: 'Dr K. Osei',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-9202',
        ageGroup: '2-and-older'
      },
      highRisk: {
        gcsUnder15OrAms: 'no',
        palpableSkullFracture: '',
        basilarSkullFractureSign: 'no'
      },
      intermediate: {
        nonFrontalHaematoma: '',
        locFiveSecOrMore: '',
        severeMechanism: 'no',
        notActingNormallyPerParent: '',
        anyLoc: 'no',
        historyOfVomiting: 'no',
        severeHeadache: 'no'
      },
      note: {
        clinicalNotes: '7-year-old bumped forehead at playground, no LOC or vomiting.'
      }
    }
  },
  {
    name: 'two-plus-intermediate',
    description: 'Child >=2y with vomiting and severe headache \u2014 observe vs CT.',
    state: {
      context: {
        clinicianName: 'Dr K. Osei',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-9202',
        ageGroup: '2-and-older'
      },
      highRisk: {
        gcsUnder15OrAms: 'no',
        palpableSkullFracture: '',
        basilarSkullFractureSign: 'no'
      },
      intermediate: {
        nonFrontalHaematoma: '',
        locFiveSecOrMore: '',
        severeMechanism: 'yes',
        notActingNormallyPerParent: '',
        anyLoc: 'yes',
        historyOfVomiting: 'yes',
        severeHeadache: 'yes'
      },
      note: {
        clinicalNotes: '7-year-old bumped forehead at playground, no LOC or vomiting.'
      }
    }
  },
  {
    name: 'two-plus-high-risk',
    description: 'Child >=2y with GCS 14 and basilar skull fracture signs \u2014 CT recommended.',
    state: {
      context: {
        clinicianName: 'Dr K. Osei',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-9202',
        ageGroup: '2-and-older'
      },
      highRisk: {
        gcsUnder15OrAms: 'yes',
        palpableSkullFracture: '',
        basilarSkullFractureSign: 'yes'
      },
      intermediate: {
        nonFrontalHaematoma: '',
        locFiveSecOrMore: '',
        severeMechanism: 'no',
        notActingNormallyPerParent: '',
        anyLoc: 'no',
        historyOfVomiting: 'no',
        severeHeadache: 'no'
      },
      note: {
        clinicalNotes: '7-year-old bumped forehead at playground, no LOC or vomiting.'
      }
    }
  },
  {
    name: 'incomplete-missing-u2',
    description:
      'Child <2y missing palpable skull fracture and intermediate checks \u2014 withheld.',
    state: {
      context: {
        clinicianName: 'Dr K. Osei',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-9201',
        ageGroup: 'under-2'
      },
      highRisk: {
        gcsUnder15OrAms: '',
        palpableSkullFracture: '',
        basilarSkullFractureSign: ''
      },
      intermediate: {
        nonFrontalHaematoma: '',
        locFiveSecOrMore: '',
        severeMechanism: '',
        notActingNormallyPerParent: '',
        anyLoc: '',
        historyOfVomiting: '',
        severeHeadache: ''
      },
      note: {
        clinicalNotes: '14-month-old fell off low sofa, crying briefly, now playful.'
      }
    }
  },
  {
    name: 'incomplete-missing-g2',
    description:
      'Child >=2y missing basilar skull fracture and intermediate checks \u2014 withheld.',
    state: {
      context: {
        clinicianName: 'Dr K. Osei',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-9202',
        ageGroup: '2-and-older'
      },
      highRisk: {
        gcsUnder15OrAms: '',
        palpableSkullFracture: '',
        basilarSkullFractureSign: ''
      },
      intermediate: {
        nonFrontalHaematoma: '',
        locFiveSecOrMore: '',
        severeMechanism: '',
        notActingNormallyPerParent: '',
        anyLoc: '',
        historyOfVomiting: '',
        severeHeadache: ''
      },
      note: {
        clinicalNotes: '7-year-old bumped forehead at playground, no LOC or vomiting.'
      }
    }
  },
  {
    name: 'incomplete-no-age-group',
    description: 'Age group blank \u2014 withheld very-low-risk classification.',
    state: {
      context: {
        clinicianName: 'Dr K. Osei',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-9209',
        ageGroup: ''
      },
      highRisk: {
        gcsUnder15OrAms: '',
        palpableSkullFracture: '',
        basilarSkullFractureSign: ''
      },
      intermediate: {
        nonFrontalHaematoma: 'no',
        locFiveSecOrMore: 'no',
        severeMechanism: 'no',
        notActingNormallyPerParent: 'no',
        anyLoc: '',
        historyOfVomiting: '',
        severeHeadache: ''
      },
      note: {
        clinicalNotes: '14-month-old fell off low sofa, crying briefly, now playful.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'under-2-very-low-risk': ['very-low-risk-no-ct', 0],
  'under-2-intermediate': ['intermediate-obs-or-ct', 4],
  'under-2-high-risk': ['high-risk-ct-recommended', 6],
  'two-plus-very-low-risk': ['very-low-risk-no-ct', 0],
  'two-plus-intermediate': ['intermediate-obs-or-ct', 4],
  'two-plus-high-risk': ['high-risk-ct-recommended', 6],
  'incomplete-missing-u2': ['', null],
  'incomplete-missing-g2': ['', null],
  'incomplete-no-age-group': ['', null]
};

describe('PECARN Paediatric Head Injury Rule scoring engine', () => {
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

describe('skull-fracture signs from the other age group', () => {
  const grade = (ageGroup: string, highRisk: Record<string, string>) =>
    calculateGrade({
      ...blankState,
      identification: { patientIdentifier: 'ED-1', ageGroup },
      highRisk: {
        gcsUnder15OrAms: 'no',
        palpableSkullFracture: 'no',
        basilarSkullFractureSign: 'no',
        ...highRisk
      },
      intermediate: {
        nonFrontalHaematoma: 'no',
        locFiveSecOrMore: 'no',
        severeMechanism: 'no',
        notActingNormallyPerParent: 'no',
        anyLoc: 'no',
        historyOfVomiting: 'no',
        severeHeadache: 'no'
      }
    } as never);
  const flagIds = (r: ReturnType<typeof calculateGrade>) =>
    (r.flaggedIssues ?? []).map((f) => f.id);

  it('withholds the band for basilar signs under 2', () => {
    const result = grade('under-2', { basilarSkullFractureSign: 'yes' });
    expect(result.riskBand).toBe('');
    expect(result.score).toBeNull();
    expect(flagIds(result)).toEqual(['F-PECARN-AGE-001']);
  });

  it('withholds the band for a palpable fracture at 2 and older', () => {
    const result = grade('2-and-older', { palpableSkullFracture: 'yes' });
    expect(result.riskBand).toBe('');
    expect(flagIds(result)).toEqual(['F-PECARN-AGE-001']);
  });

  it('keeps high risk when a predictor of the selected group is present', () => {
    const result = grade('under-2', {
      gcsUnder15OrAms: 'yes',
      basilarSkullFractureSign: 'yes'
    });
    expect(result.riskBand).toBe('high-risk-ct-recommended');
    expect(flagIds(result)).toEqual(['F-PECARN-HIGH-001', 'F-PECARN-AGE-001']);
  });
});
