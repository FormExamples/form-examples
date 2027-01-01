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
  sedation: {
    rassLevel: '',
    targetStatus: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'alert-calm-at-target',
    description: 'RASS 0 alert and calm at target.',
    state: {
      context: {
        clinicianName: 'RN J. Morales',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ICU-3101'
      },
      sedation: {
        rassLevel: '0',
        targetStatus: 'at-target'
      },
      note: {
        clinicalNotes: 'Alert, calm, ready for spontaneous breathing trial.'
      }
    }
  },
  {
    name: 'restless-plus-1',
    description: 'RASS +1 restless, at target.',
    state: {
      context: {
        clinicianName: 'RN J. Morales',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ICU-3101'
      },
      sedation: {
        rassLevel: '1',
        targetStatus: 'at-target'
      },
      note: {
        clinicalNotes: 'Alert, calm, ready for spontaneous breathing trial.'
      }
    }
  },
  {
    name: 'agitated-plus-3-off-target',
    description: 'RASS +3 very agitated pulling lines, off target.',
    state: {
      context: {
        clinicianName: 'RN J. Morales',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ICU-3101'
      },
      sedation: {
        rassLevel: '3',
        targetStatus: 'off-target'
      },
      note: {
        clinicalNotes: 'Alert, calm, ready for spontaneous breathing trial.'
      }
    }
  },
  {
    name: 'deep-sedation-minus-4',
    description: 'RASS -4 deep sedation \u2014 CAM-ICU UTA alert.',
    state: {
      context: {
        clinicianName: 'RN J. Morales',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ICU-3101'
      },
      sedation: {
        rassLevel: '-4',
        targetStatus: 'off-target'
      },
      note: {
        clinicalNotes: 'Alert, calm, ready for spontaneous breathing trial.'
      }
    }
  },
  {
    name: 'unarousable-minus-5',
    description: 'RASS -5 unarousable \u2014 urgent airway/neuro review.',
    state: {
      context: {
        clinicianName: 'RN J. Morales',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ICU-3101'
      },
      sedation: {
        rassLevel: '-5',
        targetStatus: 'off-target'
      },
      note: {
        clinicalNotes: 'Alert, calm, ready for spontaneous breathing trial.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank RASS observation \u2014 withheld target clearance.',
    state: {
      context: {
        clinicianName: 'RN J. Morales',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ICU-3101'
      },
      sedation: {
        rassLevel: '',
        targetStatus: ''
      },
      note: {
        clinicalNotes: 'Alert, calm, ready for spontaneous breathing trial.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'alert-calm-at-target': ['target-alert-or-light-sedation', 0],
  'restless-plus-1': ['restless', 1],
  'agitated-plus-3-off-target': ['agitated-or-combative', 3],
  'deep-sedation-minus-4': ['moderate-to-deep-sedation', -4],
  'unarousable-minus-5': ['unarousable', -5],
  'incomplete-blank': ['', null]
};

describe('Richmond Agitation-Sedation Scale (RASS) scoring engine', () => {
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
