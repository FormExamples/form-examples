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
  neonate: {
    birthWeightGrams: null,
    currentWeightGrams: null,
    postnatalAgeDays: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'expected-4-4',
    description: '3400 g -> 3250 g on Day 4 (-4.4%, expected).',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'postnatal-ward'
      },
      identification: {
        patientIdentifier: 'NEO-9901'
      },
      neonate: {
        birthWeightGrams: 3400,
        currentWeightGrams: 3250,
        postnatalAgeDays: 4
      },
      note: {
        clinicalNotes: 'Day 4 routine postnatal weigh; feeding well.'
      }
    }
  },
  {
    name: 'gained-above-birth',
    description: '3400 g -> 3520 g on Day 14 (+3.5% gained).',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'postnatal-ward'
      },
      identification: {
        patientIdentifier: 'NEO-9901'
      },
      neonate: {
        birthWeightGrams: 3400,
        currentWeightGrams: 3520,
        postnatalAgeDays: 14
      },
      note: {
        clinicalNotes: 'Day 4 routine postnatal weigh; feeding well.'
      }
    }
  },
  {
    name: 'borderline-8-2',
    description: '3400 g -> 3120 g on Day 5 (-8.2%, proactive feeding review).',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'postnatal-ward'
      },
      identification: {
        patientIdentifier: 'NEO-9901'
      },
      neonate: {
        birthWeightGrams: 3400,
        currentWeightGrams: 3120,
        postnatalAgeDays: 5
      },
      note: {
        clinicalNotes: 'Day 4 routine postnatal weigh; feeding well.'
      }
    }
  },
  {
    name: 'significant-10-6',
    description: '3400 g -> 3040 g on Day 5 (-10.6%, NICE NG75 urgent alert).',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'postnatal-ward'
      },
      identification: {
        patientIdentifier: 'NEO-9901'
      },
      neonate: {
        birthWeightGrams: 3400,
        currentWeightGrams: 3040,
        postnatalAgeDays: 5
      },
      note: {
        clinicalNotes: 'Day 4 routine postnatal weigh; feeding well.'
      }
    }
  },
  {
    name: 'critical-13-5',
    description: '3400 g -> 2940 g on Day 6 (-13.5%, same-day admission).',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'postnatal-ward'
      },
      identification: {
        patientIdentifier: 'NEO-9901'
      },
      neonate: {
        birthWeightGrams: 3400,
        currentWeightGrams: 2940,
        postnatalAgeDays: 6
      },
      note: {
        clinicalNotes: 'Day 4 routine postnatal weigh; feeding well.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank neonatal weights \u2014 withheld expected clearance.',
    state: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'postnatal-ward'
      },
      identification: {
        patientIdentifier: 'NEO-9901'
      },
      neonate: {
        birthWeightGrams: null,
        currentWeightGrams: null,
        postnatalAgeDays: null
      },
      note: {
        clinicalNotes: 'Day 4 routine postnatal weigh; feeding well.'
      }
    }
  }
];

describe('Newborn Postnatal Weight-Loss Percentage Calculator scoring engine', () => {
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
