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
  croup: {
    stridor: '',
    retractions: '',
    airEntry: '',
    cyanosis: '',
    consciousness: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'mild-2',
    description: 'Westley 2 \u2014 stridor on agitation + mild retractions.',
    state: {
      context: {
        clinicianName: 'Dr L. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T22:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-5101'
      },
      croup: {
        stridor: '1',
        retractions: '1',
        airEntry: '0',
        cyanosis: '0',
        consciousness: '0'
      },
      note: {
        clinicalNotes: 'Barking cough, stridor only when crying.'
      }
    }
  },
  {
    name: 'moderate-5',
    description: 'Westley 5 \u2014 stridor at rest, moderate retractions, decreased air entry.',
    state: {
      context: {
        clinicianName: 'Dr L. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T22:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-5101'
      },
      croup: {
        stridor: '2',
        retractions: '2',
        airEntry: '1',
        cyanosis: '0',
        consciousness: '0'
      },
      note: {
        clinicalNotes: 'Barking cough, stridor only when crying.'
      }
    }
  },
  {
    name: 'severe-10',
    description:
      'Westley 10 \u2014 stridor at rest, severe retractions, decreased air entry, cyanosis on agitation.',
    state: {
      context: {
        clinicianName: 'Dr L. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T22:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-5101'
      },
      croup: {
        stridor: '2',
        retractions: '3',
        airEntry: '1',
        cyanosis: '4',
        consciousness: '0'
      },
      note: {
        clinicalNotes: 'Barking cough, stridor only when crying.'
      }
    }
  },
  {
    name: 'impending-failure-17',
    description: 'Westley 17 \u2014 maximum severity with cyanosis at rest and disorientation.',
    state: {
      context: {
        clinicianName: 'Dr L. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T22:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-5101'
      },
      croup: {
        stridor: '2',
        retractions: '3',
        airEntry: '2',
        cyanosis: '5',
        consciousness: '5'
      },
      note: {
        clinicalNotes: 'Barking cough, stridor only when crying.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank croup score \u2014 withheld mild clearance.',
    state: {
      context: {
        clinicianName: 'Dr L. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T22:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-5101'
      },
      croup: {
        stridor: '',
        retractions: '',
        airEntry: '',
        cyanosis: '',
        consciousness: ''
      },
      note: {
        clinicalNotes: 'Barking cough, stridor only when crying.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'mild-2': ['mild-croup', 2],
  'moderate-5': ['moderate-croup', 5],
  'severe-10': ['impending-respiratory-failure', 10],
  'impending-failure-17': ['impending-respiratory-failure', 17],
  'incomplete-blank': ['', null]
};

describe('Westley Croup Severity Score scoring engine', () => {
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
      name: 'disorientation-only',
      state: {
        context: {
          clinicianName: 'Dr L. Evans',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T22:00',
          careSetting: 'paediatric-ed'
        },
        identification: {
          patientIdentifier: 'PED-5101'
        },
        croup: {
          stridor: '1',
          retractions: '1',
          airEntry: '0',
          cyanosis: '0',
          consciousness: '5'
        },
        note: {
          clinicalNotes: 'Barking cough, stridor only when crying.'
        }
      },
      expect: {
        riskBand: 'impending-respiratory-failure'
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
