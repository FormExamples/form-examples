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
  labs: {
    patientPtSec: null,
    controlPtSec: null,
    bilirubinUmolL: null,
    infectionScreened: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'non-severe-14',
    description: 'PT 14 vs 12, bilirubin 85.5 umol/L (5 mg/dL) -> mDF 14.2 (non-severe).',
    state: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'HEP-4301'
      },
      labs: {
        patientPtSec: 14.0,
        controlPtSec: 12.0,
        bilirubinUmolL: 85.5,
        infectionScreened: 'yes'
      },
      note: {
        clinicalNotes: 'Mild alcoholic hepatitis, nutrition and alcohol team involved.'
      }
    }
  },
  {
    name: 'severe-unscreened',
    description:
      'PT 22 vs 12, bilirubin 265 umol/L (15.5 mg/dL) -> mDF 61.5 with pending infection screen.',
    state: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'HEP-4301'
      },
      labs: {
        patientPtSec: 22.0,
        controlPtSec: 12.0,
        bilirubinUmolL: 265.0,
        infectionScreened: 'no'
      },
      note: {
        clinicalNotes: 'Mild alcoholic hepatitis, nutrition and alcohol team involved.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Missing lab values \u2014 withheld non-severe band.',
    state: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'HEP-4301'
      },
      labs: {
        patientPtSec: null,
        controlPtSec: null,
        bilirubinUmolL: null,
        infectionScreened: ''
      },
      note: {
        clinicalNotes: 'Mild alcoholic hepatitis, nutrition and alcohol team involved.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'non-severe-14': ['non-severe-alcoholic-hepatitis', 14.2],
  'severe-unscreened': ['severe-alcoholic-hepatitis', 61.5],
  'incomplete-blank': ['', null]
};

describe("Maddrey's Discriminant Function for Alcoholic Hepatitis scoring engine", () => {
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
