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
  decision: {
    specificDecision: '',
    practicableStepsTaken: ''
  },
  functional: {
    canUnderstand: '',
    canRetain: '',
    canUseOrWeigh: '',
    canCommunicate: ''
  },
  diagnostic: {
    impairmentPresent: '',
    causativeNexus: ''
  },
  bestInterests: {
    bestInterestsConsidered: '',
    validLpaOrAdrt: '',
    imcaRequired: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'has-capacity-full',
    description:
      'Demonstrates all four functional abilities with practicable support \u2014 has capacity.',
    state: {
      context: {
        clinicianName: 'Dr M. Okafor',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'acute-ward'
      },
      identification: {
        patientIdentifier: 'NHS-5501'
      },
      decision: {
        specificDecision: 'Consent to elective hip arthroplasty',
        practicableStepsTaken: 'yes'
      },
      functional: {
        canUnderstand: 'yes',
        canRetain: 'yes',
        canUseOrWeigh: 'yes',
        canCommunicate: 'yes'
      },
      diagnostic: {
        impairmentPresent: 'no',
        causativeNexus: ''
      },
      bestInterests: {
        bestInterestsConsidered: 'no',
        validLpaOrAdrt: 'no',
        imcaRequired: 'no'
      },
      note: {
        clinicalNotes: 'Patient clearly explained risks, benefits, and alternatives.'
      }
    }
  },
  {
    name: 'has-capacity-no-nexus',
    description:
      'Has dementia (impairment present) but passes all four functional tests \u2014 presumption of capacity upheld.',
    state: {
      context: {
        clinicianName: 'Dr M. Okafor',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'acute-ward'
      },
      identification: {
        patientIdentifier: 'NHS-5501'
      },
      decision: {
        specificDecision: 'Consent to elective hip arthroplasty',
        practicableStepsTaken: 'yes'
      },
      functional: {
        canUnderstand: 'yes',
        canRetain: 'yes',
        canUseOrWeigh: 'yes',
        canCommunicate: 'yes'
      },
      diagnostic: {
        impairmentPresent: 'yes',
        causativeNexus: 'no'
      },
      bestInterests: {
        bestInterestsConsidered: 'no',
        validLpaOrAdrt: 'no',
        imcaRequired: 'no'
      },
      note: {
        clinicalNotes: 'Patient clearly explained risks, benefits, and alternatives.'
      }
    }
  },
  {
    name: 'lacks-capacity-with-lpa-imca',
    description:
      'Unable to retain or weigh discharge risks due to acute delirium (causative nexus met), with LPA and IMCA flags.',
    state: {
      context: {
        clinicianName: 'Dr M. Okafor',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'acute-ward'
      },
      identification: {
        patientIdentifier: 'NHS-5501'
      },
      decision: {
        specificDecision: 'Consent to elective hip arthroplasty',
        practicableStepsTaken: 'yes'
      },
      functional: {
        canUnderstand: 'yes',
        canRetain: 'no',
        canUseOrWeigh: 'no',
        canCommunicate: 'yes'
      },
      diagnostic: {
        impairmentPresent: 'yes',
        causativeNexus: 'yes'
      },
      bestInterests: {
        bestInterestsConsidered: 'yes',
        validLpaOrAdrt: 'yes',
        imcaRequired: 'yes'
      },
      note: {
        clinicalNotes: 'Patient clearly explained risks, benefits, and alternatives.'
      }
    }
  },
  {
    name: 'defer-support-not-taken',
    description:
      'Interpreter not yet arranged \u2014 practicable steps not taken, determination deferred.',
    state: {
      context: {
        clinicianName: 'Dr M. Okafor',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'acute-ward'
      },
      identification: {
        patientIdentifier: 'NHS-5501'
      },
      decision: {
        specificDecision: 'Consent to endoscopy',
        practicableStepsTaken: 'no'
      },
      functional: {
        canUnderstand: 'no',
        canRetain: 'yes',
        canUseOrWeigh: 'yes',
        canCommunicate: 'no'
      },
      diagnostic: {
        impairmentPresent: 'no',
        causativeNexus: ''
      },
      bestInterests: {
        bestInterestsConsidered: 'no',
        validLpaOrAdrt: 'no',
        imcaRequired: 'no'
      },
      note: {
        clinicalNotes: 'Patient clearly explained risks, benefits, and alternatives.'
      }
    }
  },
  {
    name: 'incomplete-missing-nexus',
    description:
      'Functional inability and impairment present, but causative nexus left blank \u2014 incomplete.',
    state: {
      context: {
        clinicianName: 'Dr M. Okafor',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'acute-ward'
      },
      identification: {
        patientIdentifier: 'NHS-5501'
      },
      decision: {
        specificDecision: 'Consent to elective hip arthroplasty',
        practicableStepsTaken: 'yes'
      },
      functional: {
        canUnderstand: 'no',
        canRetain: 'yes',
        canUseOrWeigh: 'yes',
        canCommunicate: 'yes'
      },
      diagnostic: {
        impairmentPresent: 'yes',
        causativeNexus: ''
      },
      bestInterests: {
        bestInterestsConsidered: 'no',
        validLpaOrAdrt: 'no',
        imcaRequired: 'no'
      },
      note: {
        clinicalNotes: 'Patient clearly explained risks, benefits, and alternatives.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description:
      'Unanswered decision and functional fields \u2014 withheld capacity determination.',
    state: {
      context: {
        clinicianName: 'Dr M. Okafor',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'acute-ward'
      },
      identification: {
        patientIdentifier: 'NHS-5501'
      },
      decision: {
        specificDecision: '',
        practicableStepsTaken: ''
      },
      functional: {
        canUnderstand: '',
        canRetain: '',
        canUseOrWeigh: '',
        canCommunicate: ''
      },
      diagnostic: {
        impairmentPresent: '',
        causativeNexus: ''
      },
      bestInterests: {
        bestInterestsConsidered: 'no',
        validLpaOrAdrt: 'no',
        imcaRequired: 'no'
      },
      note: {
        clinicalNotes: 'Patient clearly explained risks, benefits, and alternatives.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'has-capacity-full': ['has-capacity', 0],
  'has-capacity-no-nexus': ['has-capacity', 0],
  'lacks-capacity-with-lpa-imca': ['lacks-capacity', 2],
  'defer-support-not-taken': ['defer-support-needed', 2],
  'incomplete-missing-nexus': ['', null],
  'incomplete-blank': ['', null]
};

describe('Mental Capacity Assessment (MCA 2005) scoring engine', () => {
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
      name: 'all-abilities-no-without-impairment',
      state: {
        context: {
          clinicianName: 'Dr M. Okafor',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T11:00',
          careSetting: 'acute-ward'
        },
        identification: {
          patientIdentifier: 'NHS-5501'
        },
        decision: {
          specificDecision: 'Consent to elective hip arthroplasty',
          practicableStepsTaken: 'yes'
        },
        functional: {
          canUnderstand: 'no',
          canRetain: 'no',
          canUseOrWeigh: 'no',
          canCommunicate: 'no'
        },
        diagnostic: {
          impairmentPresent: 'no',
          causativeNexus: ''
        },
        bestInterests: {
          bestInterestsConsidered: 'no',
          validLpaOrAdrt: 'no',
          imcaRequired: 'no'
        },
        note: {
          clinicalNotes: 'Patient clearly explained risks, benefits, and alternatives.'
        }
      },
      expect: {
        riskBand: '',
        score: 4
      },
      flags: ['F-MCA-NEXUS-001'],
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
