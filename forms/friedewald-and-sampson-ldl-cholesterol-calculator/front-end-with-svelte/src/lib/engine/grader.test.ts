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
  lipids: {
    totalCholesterolMmolL: null,
    hdlCholesterolMmolL: null,
    triglyceridesMmolL: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'optimal-friedewald',
    description: 'TC 4.4, HDL 1.5, TG 1.1 -> Friedewald LDL-C 2.40 mmol/L.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'LIP-7801'
      },
      lipids: {
        totalCholesterolMmolL: 4.4,
        hdlCholesterolMmolL: 1.5,
        triglyceridesMmolL: 1.1
      },
      note: {
        clinicalNotes: 'Routine lipid check.'
      }
    }
  },
  {
    name: 'high-tg-sampson-switch',
    description: 'TC 6.8, HDL 1.0, TG 6.0 -> TG >= 4.5 switches to NIH Sampson LDL-C.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'LIP-7801'
      },
      lipids: {
        totalCholesterolMmolL: 6.8,
        hdlCholesterolMmolL: 1.0,
        triglyceridesMmolL: 6.0
      },
      note: {
        clinicalNotes: 'Routine lipid check.'
      }
    }
  },
  {
    name: 'severe-fh-ldl',
    description: 'TC 7.8, HDL 1.2, TG 1.5 -> LDL-C 5.92 mmol/L (FH screening alert).',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'LIP-7801'
      },
      lipids: {
        totalCholesterolMmolL: 7.8,
        hdlCholesterolMmolL: 1.2,
        triglyceridesMmolL: 1.5
      },
      note: {
        clinicalNotes: 'Routine lipid check.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank lipid panel \u2014 withheld optimal clearance.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'LIP-7801'
      },
      lipids: {
        totalCholesterolMmolL: null,
        hdlCholesterolMmolL: null,
        triglyceridesMmolL: null
      },
      note: {
        clinicalNotes: 'Routine lipid check.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'optimal-friedewald': ['optimal-or-near-optimal-ldl', 2.4],
  'high-tg-sampson-switch': ['elevated-ldl', 3.31],
  'severe-fh-ldl': ['very-high-ldl-fh-screen', 5.92],
  'incomplete-blank': ['', null]
};

describe('LDL Cholesterol Calculator (Friedewald & NIH Sampson 2020) scoring engine', () => {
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
