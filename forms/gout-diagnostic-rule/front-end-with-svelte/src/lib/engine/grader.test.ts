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
  gout: {
    maleSex: '',
    previousAttack: '',
    onsetWithin1Day: '',
    jointRedness: '',
    firstMtpJoint: '',
    hypertensionOrCvd: '',
    uricAcidHigh: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-0',
    description: 'Score 0 \u2014 low probability of acute gout.',
    state: {
      context: {
        clinicianName: 'Dr M. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'GOU-5701'
      },
      gout: {
        maleSex: 'no',
        previousAttack: 'no',
        onsetWithin1Day: 'no',
        jointRedness: 'no',
        firstMtpJoint: 'no',
        hypertensionOrCvd: 'no',
        uricAcidHigh: 'no'
      },
      note: {
        clinicalNotes: 'Subacute knee swelling, low gout probability.'
      }
    }
  },
  {
    name: 'intermediate-5-5',
    description: 'Score 5.5 (male, previous attack, hypertension) \u2014 aspirate joint.',
    state: {
      context: {
        clinicianName: 'Dr M. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'GOU-5701'
      },
      gout: {
        maleSex: 'yes',
        previousAttack: 'yes',
        onsetWithin1Day: 'no',
        jointRedness: 'no',
        firstMtpJoint: 'no',
        hypertensionOrCvd: 'yes',
        uricAcidHigh: 'no'
      },
      note: {
        clinicalNotes: 'Subacute knee swelling, low gout probability.'
      }
    }
  },
  {
    name: 'high-13',
    description: 'Score 13.0 \u2014 classic podagra with hyperuricaemia.',
    state: {
      context: {
        clinicianName: 'Dr M. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'GOU-5701'
      },
      gout: {
        maleSex: 'yes',
        previousAttack: 'yes',
        onsetWithin1Day: 'yes',
        jointRedness: 'yes',
        firstMtpJoint: 'yes',
        hypertensionOrCvd: 'yes',
        uricAcidHigh: 'yes'
      },
      note: {
        clinicalNotes: 'Subacute knee swelling, low gout probability.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank gout rule \u2014 withheld low-probability clearance.',
    state: {
      context: {
        clinicianName: 'Dr M. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'GOU-5701'
      },
      gout: {
        maleSex: '',
        previousAttack: '',
        onsetWithin1Day: '',
        jointRedness: '',
        firstMtpJoint: '',
        hypertensionOrCvd: '',
        uricAcidHigh: ''
      },
      note: {
        clinicalNotes: 'Subacute knee swelling, low gout probability.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-0': ['low-probability-gout', 0],
  'intermediate-5-5': ['intermediate-consider-aspiration', 5.5],
  'high-13': ['high-probability-gout', 13],
  'incomplete-blank': ['', null]
};

describe('Acute Gout Clinical Diagnostic Rule (Janssens) scoring engine', () => {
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
      name: 'red-joint-low-score',
      state: {
        context: {
          clinicianName: 'Dr M. Reid',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T12:00',
          careSetting: 'primary-care'
        },
        identification: {
          patientIdentifier: 'GOU-5701'
        },
        gout: {
          maleSex: 'no',
          previousAttack: 'no',
          onsetWithin1Day: 'no',
          jointRedness: 'yes',
          firstMtpJoint: 'no',
          hypertensionOrCvd: 'no',
          uricAcidHigh: 'no'
        },
        note: {
          clinicalNotes: 'Subacute knee swelling, low gout probability.'
        }
      },
      expect: {
        riskBand: 'low-probability-gout',
        score: 1
      },
      flags: ['F-GOUT-SEP-001'],
      noflags: []
    },
    {
      name: 'low-0',
      state: {
        context: {
          clinicianName: 'Dr M. Reid',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T12:00',
          careSetting: 'primary-care'
        },
        identification: {
          patientIdentifier: 'GOU-5701'
        },
        gout: {
          maleSex: 'no',
          previousAttack: 'no',
          onsetWithin1Day: 'no',
          jointRedness: 'no',
          firstMtpJoint: 'no',
          hypertensionOrCvd: 'no',
          uricAcidHigh: 'no'
        },
        note: {
          clinicalNotes: 'Subacute knee swelling, low gout probability.'
        }
      },
      expect: {},
      flags: [],
      noflags: ['F-GOUT-SEP-001']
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
