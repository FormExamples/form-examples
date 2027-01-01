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
  highRisk: {
    gcsUnder15At2h: '',
    openOrDepressedSkullFracture: '',
    basalSkullFractureSign: '',
    vomitingTwoOrMore: '',
    age65OrOlder: ''
  },
  mediumRisk: {
    retrogradeAmnesia30Min: '',
    dangerousMechanism: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'no-ct-indicated',
    description: 'All high-risk and medium-risk criteria absent \u2014 no CT indicated.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T16:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-9101'
      },
      highRisk: {
        gcsUnder15At2h: 'no',
        openOrDepressedSkullFracture: 'no',
        basalSkullFractureSign: 'no',
        vomitingTwoOrMore: 'no',
        age65OrOlder: 'no'
      },
      mediumRisk: {
        retrogradeAmnesia30Min: 'no',
        dangerousMechanism: 'no'
      },
      note: {
        clinicalNotes: 'Minor head injury with brief LOC, GCS 15 throughout, not anticoagulated.'
      }
    }
  },
  {
    name: 'medium-risk-amnesia-mechanism',
    description:
      'Retrograde amnesia 45 min after fall down 6 stairs \u2014 medium-risk CT indicated.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T16:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-9101'
      },
      highRisk: {
        gcsUnder15At2h: 'no',
        openOrDepressedSkullFracture: 'no',
        basalSkullFractureSign: 'no',
        vomitingTwoOrMore: 'no',
        age65OrOlder: 'no'
      },
      mediumRisk: {
        retrogradeAmnesia30Min: 'yes',
        dangerousMechanism: 'yes'
      },
      note: {
        clinicalNotes: 'Minor head injury with brief LOC, GCS 15 throughout, not anticoagulated.'
      }
    }
  },
  {
    name: 'high-risk-all-red-flags',
    description:
      'Elderly patient with GCS 14 at 2h, basal skull fracture, open skull fracture, and vomiting \u2014 urgent CT.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T16:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-9101'
      },
      highRisk: {
        gcsUnder15At2h: 'yes',
        openOrDepressedSkullFracture: 'yes',
        basalSkullFractureSign: 'yes',
        vomitingTwoOrMore: 'yes',
        age65OrOlder: 'yes'
      },
      mediumRisk: {
        retrogradeAmnesia30Min: 'no',
        dangerousMechanism: 'no'
      },
      note: {
        clinicalNotes: 'Minor head injury with brief LOC, GCS 15 throughout, not anticoagulated.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All criteria blank \u2014 withheld no-CT decision.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T16:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-9101'
      },
      highRisk: {
        gcsUnder15At2h: '',
        openOrDepressedSkullFracture: '',
        basalSkullFractureSign: '',
        vomitingTwoOrMore: '',
        age65OrOlder: ''
      },
      mediumRisk: {
        retrogradeAmnesia30Min: '',
        dangerousMechanism: ''
      },
      note: {
        clinicalNotes: 'Minor head injury with brief LOC, GCS 15 throughout, not anticoagulated.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'no-ct-indicated': ['no-ct-indicated', 0],
  'medium-risk-amnesia-mechanism': ['medium-risk-ct-indicated', 2],
  'high-risk-all-red-flags': ['high-risk-ct-urgent', 15],
  'incomplete-blank': ['', null]
};

describe('Canadian CT Head Rule scoring engine', () => {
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
      name: 'no-ct-indicated',
      state: {
        context: {
          clinicianName: 'Dr S. Patel',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T16:00',
          careSetting: 'emergency-department'
        },
        identification: {
          patientIdentifier: 'ED-9101'
        },
        highRisk: {
          gcsUnder15At2h: 'no',
          openOrDepressedSkullFracture: 'no',
          basalSkullFractureSign: 'no',
          vomitingTwoOrMore: 'no',
          age65OrOlder: 'no'
        },
        mediumRisk: {
          retrogradeAmnesia30Min: 'no',
          dangerousMechanism: 'no'
        },
        note: {
          clinicalNotes: 'Minor head injury with brief LOC, GCS 15 throughout, not anticoagulated.'
        }
      },
      expect: {
        riskBand: 'no-ct-indicated'
      },
      flags: ['F-CCHR-EXCL-001'],
      noflags: []
    },
    {
      name: 'high-risk-all-red-flags',
      state: {
        context: {
          clinicianName: 'Dr S. Patel',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T16:00',
          careSetting: 'emergency-department'
        },
        identification: {
          patientIdentifier: 'ED-9101'
        },
        highRisk: {
          gcsUnder15At2h: 'yes',
          openOrDepressedSkullFracture: 'yes',
          basalSkullFractureSign: 'yes',
          vomitingTwoOrMore: 'yes',
          age65OrOlder: 'yes'
        },
        mediumRisk: {
          retrogradeAmnesia30Min: 'no',
          dangerousMechanism: 'no'
        },
        note: {
          clinicalNotes: 'Minor head injury with brief LOC, GCS 15 throughout, not anticoagulated.'
        }
      },
      expect: {
        riskBand: 'high-risk-ct-urgent'
      },
      flags: [],
      noflags: ['F-CCHR-EXCL-001']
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
