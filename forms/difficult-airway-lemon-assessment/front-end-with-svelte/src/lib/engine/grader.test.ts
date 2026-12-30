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
  airway: {
    lookExternally: '',
    evaluate332: '',
    mallampatiClass: '',
    obstructionObesity: '',
    neckMobility: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-risk-clean',
    description: 'LEMON 0 \u2014 normal anatomy.',
    state: {
      context: {
        clinicianName: "Dr C. O'Neill",
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'AIR-3501'
      },
      airway: {
        lookExternally: 'none',
        evaluate332: 'all-normal',
        mallampatiClass: 'class-1',
        obstructionObesity: 'none',
        neckMobility: 'normal'
      },
      note: {
        clinicalNotes: 'Uncomplicated pre-intubation airway exam.'
      }
    }
  },
  {
    name: 'moderate-risk-3',
    description: 'LEMON 3 \u2014 Mallampati III, severe obesity, 1 abnormal 3-3-2.',
    state: {
      context: {
        clinicianName: "Dr C. O'Neill",
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'AIR-3501'
      },
      airway: {
        lookExternally: 'one-feature',
        evaluate332: 'one-abnormal',
        mallampatiClass: 'class-3',
        obstructionObesity: 'none',
        neckMobility: 'normal'
      },
      note: {
        clinicalNotes: 'Uncomplicated pre-intubation airway exam.'
      }
    }
  },
  {
    name: 'moderate-risk-obesity',
    description: 'LEMON 4 \u2014 two abnormal 3-3-2, Class II, obesity, restricted neck.',
    state: {
      context: {
        clinicianName: "Dr C. O'Neill",
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'AIR-3501'
      },
      airway: {
        lookExternally: 'none',
        evaluate332: 'two-abnormal',
        mallampatiClass: 'class-2',
        obstructionObesity: 'obesity-only',
        neckMobility: 'restricted'
      },
      note: {
        clinicalNotes: 'Uncomplicated pre-intubation airway exam.'
      }
    }
  },
  {
    name: 'high-risk-obstruction',
    description:
      'LEMON 10 \u2014 trauma, all 3-3-2 abnormal, Mallampati IV, airway obstruction, C-collar.',
    state: {
      context: {
        clinicianName: "Dr C. O'Neill",
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'AIR-3501'
      },
      airway: {
        lookExternally: 'multiple-or-trauma',
        evaluate332: 'all-three-abnormal',
        mallampatiClass: 'class-4',
        obstructionObesity: 'airway-obstruction',
        neckMobility: 'restricted'
      },
      note: {
        clinicalNotes: 'Uncomplicated pre-intubation airway exam.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All LEMON fields blank \u2014 withheld low-risk clearance.',
    state: {
      context: {
        clinicianName: "Dr C. O'Neill",
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'AIR-3501'
      },
      airway: {
        lookExternally: '',
        evaluate332: '',
        mallampatiClass: '',
        obstructionObesity: '',
        neckMobility: ''
      },
      note: {
        clinicalNotes: 'Uncomplicated pre-intubation airway exam.'
      }
    }
  }
];

describe('LEMON & Mallampati Difficult Airway Assessment scoring engine', () => {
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
      expect(result.riskBand).toBeDefined();
      expect(Array.isArray(result.firedRules)).toBe(true);
      expect(Array.isArray(result.flaggedIssues)).toBe(true);
    });
  }
});
