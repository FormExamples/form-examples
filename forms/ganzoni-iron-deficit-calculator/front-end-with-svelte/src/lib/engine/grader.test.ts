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
  iron: {
    weightKg: null,
    targetHbGDl: null,
    actualHbGDl: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'stores-only-500',
    description: '65 kg, Hb 13.0 vs target 13.0 -> 500 mg stores only.',
    state: {
      context: {
        clinicianName: 'Dr C. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'haematology'
      },
      identification: {
        patientIdentifier: 'IRN-7501'
      },
      iron: {
        weightKg: 65,
        targetHbGDl: 13.0,
        actualHbGDl: 13.0
      },
      note: {
        clinicalNotes: 'Non-anaemic iron deficiency stores replenishment.'
      }
    }
  },
  {
    name: 'paediatric-under-35kg',
    description: '25 kg child, Hb 10.0 vs 13.0 -> 375 mg stores + 180 = 555 mg single infusion.',
    state: {
      context: {
        clinicianName: 'Dr C. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'haematology'
      },
      identification: {
        patientIdentifier: 'IRN-7501'
      },
      iron: {
        weightKg: 25,
        targetHbGDl: 13.0,
        actualHbGDl: 10.0
      },
      note: {
        clinicalNotes: 'Non-anaemic iron deficiency stores replenishment.'
      }
    }
  },
  {
    name: 'multi-dose-1340',
    description: '70 kg, Hb 8.0 vs 13.0 -> 1,340 mg requiring split IV infusions.',
    state: {
      context: {
        clinicianName: 'Dr C. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'haematology'
      },
      identification: {
        patientIdentifier: 'IRN-7501'
      },
      iron: {
        weightKg: 70,
        targetHbGDl: 13.0,
        actualHbGDl: 8.0
      },
      note: {
        clinicalNotes: 'Non-anaemic iron deficiency stores replenishment.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank Ganzoni inputs \u2014 withheld repletion band.',
    state: {
      context: {
        clinicianName: 'Dr C. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'haematology'
      },
      identification: {
        patientIdentifier: 'IRN-7501'
      },
      iron: {
        weightKg: null,
        targetHbGDl: null,
        actualHbGDl: null
      },
      note: {
        clinicalNotes: 'Non-anaemic iron deficiency stores replenishment.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'stores-only-500': ['stores-repletion-only', 500],
  'paediatric-under-35kg': ['single-infusion-iv-iron', 555],
  'multi-dose-1340': ['multi-dose-iv-iron', 1340],
  'incomplete-blank': ['', null]
};

describe('Ganzoni Formula IV Iron Deficit Calculator scoring engine', () => {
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
