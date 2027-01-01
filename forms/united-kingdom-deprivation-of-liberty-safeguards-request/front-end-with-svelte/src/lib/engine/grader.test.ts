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
  dols: {
    lacksCapacityForCare: '',
    continuousSupervision: '',
    notFreeToLeave: '',
    alreadyDeprivedUrgent: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'not-triggered-0',
    description: 'Has capacity and free to leave \u2014 DoLS not triggered.',
    state: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'acute-hospital'
      },
      identification: {
        patientIdentifier: 'DOL-6501'
      },
      dols: {
        lacksCapacityForCare: 'no',
        continuousSupervision: 'no',
        notFreeToLeave: 'no',
        alreadyDeprivedUrgent: 'no'
      },
      note: {
        clinicalNotes: 'Patient has full capacity and is free to leave.'
      }
    }
  },
  {
    name: 'unlawful-restriction-with-capacity',
    description: 'Has capacity yet prevented from leaving \u2014 unlawful restriction warning.',
    state: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'acute-hospital'
      },
      identification: {
        patientIdentifier: 'DOL-6501'
      },
      dols: {
        lacksCapacityForCare: 'no',
        continuousSupervision: 'yes',
        notFreeToLeave: 'yes',
        alreadyDeprivedUrgent: 'no'
      },
      note: {
        clinicalNotes: 'Patient has full capacity and is free to leave.'
      }
    }
  },
  {
    name: 'standard-dols-6',
    description: 'Planned care-home transfer with restrictions \u2014 Standard DoLS Form 1.',
    state: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'acute-hospital'
      },
      identification: {
        patientIdentifier: 'DOL-6501'
      },
      dols: {
        lacksCapacityForCare: 'yes',
        continuousSupervision: 'yes',
        notFreeToLeave: 'yes',
        alreadyDeprivedUrgent: 'no'
      },
      note: {
        clinicalNotes: 'Patient has full capacity and is free to leave.'
      }
    }
  },
  {
    name: 'urgent-plus-standard-8',
    description:
      'Restrictions already in place on an acute ward \u2014 7-day Urgent + Standard DoLS.',
    state: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'acute-hospital'
      },
      identification: {
        patientIdentifier: 'DOL-6501'
      },
      dols: {
        lacksCapacityForCare: 'yes',
        continuousSupervision: 'yes',
        notFreeToLeave: 'yes',
        alreadyDeprivedUrgent: 'yes'
      },
      note: {
        clinicalNotes: 'Patient has full capacity and is free to leave.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank DoLS screen \u2014 withheld clearance.',
    state: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'acute-hospital'
      },
      identification: {
        patientIdentifier: 'DOL-6501'
      },
      dols: {
        lacksCapacityForCare: '',
        continuousSupervision: '',
        notFreeToLeave: '',
        alreadyDeprivedUrgent: ''
      },
      note: {
        clinicalNotes: 'Patient has full capacity and is free to leave.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'not-triggered-0': ['dols-not-triggered-review-restrictions', 0],
  'unlawful-restriction-with-capacity': ['dols-not-triggered-review-restrictions', 4],
  'standard-dols-6': ['standard-dols-request-required', 6],
  'urgent-plus-standard-8': ['urgent-and-standard-dols-required', 8],
  'incomplete-blank': ['', null]
};

describe('UK Deprivation of Liberty Safeguards (DoLS Form 1) Request scoring engine', () => {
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
      name: 'has-capacity-all-else-yes',
      state: {
        context: {
          clinicianName: 'Dr C. Evans',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T14:00',
          careSetting: 'acute-hospital'
        },
        identification: {
          patientIdentifier: 'DOL-6501'
        },
        dols: {
          lacksCapacityForCare: 'no',
          continuousSupervision: 'yes',
          notFreeToLeave: 'yes',
          alreadyDeprivedUrgent: 'yes'
        },
        note: {
          clinicalNotes: 'Patient has full capacity and is free to leave.'
        }
      },
      expect: {
        riskBand: 'dols-not-triggered-review-restrictions',
        score: 6
      },
      flags: ['F-DOLS-CAP-001'],
      noflags: ['F-DOLS-7DAY-001']
    },
    {
      name: 'free-to-leave-all-else-yes',
      state: {
        context: {
          clinicianName: 'Dr C. Evans',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T14:00',
          careSetting: 'acute-hospital'
        },
        identification: {
          patientIdentifier: 'DOL-6501'
        },
        dols: {
          lacksCapacityForCare: 'yes',
          continuousSupervision: 'yes',
          notFreeToLeave: 'no',
          alreadyDeprivedUrgent: 'yes'
        },
        note: {
          clinicalNotes: 'Patient has full capacity and is free to leave.'
        }
      },
      expect: {
        riskBand: 'dols-not-triggered-review-restrictions',
        score: 6
      },
      flags: [],
      noflags: ['F-DOLS-7DAY-001']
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
