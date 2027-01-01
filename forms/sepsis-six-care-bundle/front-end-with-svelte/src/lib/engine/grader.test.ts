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
  bundle: {
    oxygenGiven: '',
    bloodCulturesTaken: '',
    ivAntibioticsGiven: '',
    ivFluidsStarted: '',
    lactateMeasured: '',
    urineOutputMonitored: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'bundle-complete-6',
    description: 'All 6 elements completed within 1 hour.',
    state: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'SEP-3501'
      },
      bundle: {
        oxygenGiven: 'completed',
        bloodCulturesTaken: 'completed',
        ivAntibioticsGiven: 'completed',
        ivFluidsStarted: 'completed',
        lactateMeasured: 'completed',
        urineOutputMonitored: 'completed'
      },
      note: {
        clinicalNotes: 'Red-flag sepsis identified at 13:15; all 6 elements delivered by 13:55.'
      }
    }
  },
  {
    name: 'bundle-complete-na',
    description:
      'Normotensive on room air (O2 and fluids N/A, other 4 completed) \u2014 6/6 complete.',
    state: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'SEP-3501'
      },
      bundle: {
        oxygenGiven: 'not-applicable',
        bloodCulturesTaken: 'completed',
        ivAntibioticsGiven: 'completed',
        ivFluidsStarted: 'not-applicable',
        lactateMeasured: 'completed',
        urineOutputMonitored: 'completed'
      },
      note: {
        clinicalNotes: 'Red-flag sepsis identified at 13:15; all 6 elements delivered by 13:55.'
      }
    }
  },
  {
    name: 'incomplete-urgent-4',
    description:
      'Antibiotics and urine output still pending \u2014 4/6 urgent with overdue antibiotics flag.',
    state: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'SEP-3501'
      },
      bundle: {
        oxygenGiven: 'completed',
        bloodCulturesTaken: 'completed',
        ivAntibioticsGiven: 'pending-or-missed',
        ivFluidsStarted: 'completed',
        lactateMeasured: 'completed',
        urineOutputMonitored: 'pending-or-missed'
      },
      note: {
        clinicalNotes: 'Red-flag sepsis identified at 13:15; all 6 elements delivered by 13:55.'
      }
    }
  },
  {
    name: 'breach-critical-1',
    description:
      'Only blood cultures taken \u2014 1/6 critical breach with antibiotics, lactate, and resuscitation flags.',
    state: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'SEP-3501'
      },
      bundle: {
        oxygenGiven: 'pending-or-missed',
        bloodCulturesTaken: 'completed',
        ivAntibioticsGiven: 'pending-or-missed',
        ivFluidsStarted: 'pending-or-missed',
        lactateMeasured: 'pending-or-missed',
        urineOutputMonitored: 'pending-or-missed'
      },
      note: {
        clinicalNotes: 'Red-flag sepsis identified at 13:15; all 6 elements delivered by 13:55.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All 6 bundle items blank \u2014 withheld completion status.',
    state: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'SEP-3501'
      },
      bundle: {
        oxygenGiven: '',
        bloodCulturesTaken: '',
        ivAntibioticsGiven: '',
        ivFluidsStarted: '',
        lactateMeasured: '',
        urineOutputMonitored: ''
      },
      note: {
        clinicalNotes: 'Red-flag sepsis identified at 13:15; all 6 elements delivered by 13:55.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'bundle-complete-6': ['bundle-complete', 6],
  'bundle-complete-na': ['bundle-complete', 6],
  'incomplete-urgent-4': ['bundle-incomplete-urgent', 4],
  'breach-critical-1': ['bundle-breach-critical', 1],
  'incomplete-blank': ['', null]
};

describe('Sepsis Six 1-Hour Care Bundle scoring engine', () => {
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
