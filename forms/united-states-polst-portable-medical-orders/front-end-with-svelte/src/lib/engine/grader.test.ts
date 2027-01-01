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
  orders: {
    cprOrder: '',
    medicalInterventions: '',
    artificialNutrition: ''
  },
  signatures: {
    clinicianSigned: '',
    patientOrSurrogateSigned: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'valid-dnr-comfort',
    description: 'Valid signed DNR + Comfort-Focused + no artificial nutrition.',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'palliative-hospice'
      },
      identification: {
        patientIdentifier: 'POL-5201'
      },
      orders: {
        cprOrder: 'dnr',
        medicalInterventions: 'comfort-focused',
        artificialNutrition: 'none'
      },
      signatures: {
        clinicianSigned: 'yes',
        patientOrSurrogateSigned: 'yes'
      },
      note: {
        clinicalNotes: 'Goals-of-care conversation completed with patient and spouse.'
      }
    }
  },
  {
    name: 'valid-full-code',
    description: 'Valid signed Attempt CPR + Full Treatment + trial nutrition.',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'palliative-hospice'
      },
      identification: {
        patientIdentifier: 'POL-5201'
      },
      orders: {
        cprOrder: 'attempt-cpr',
        medicalInterventions: 'full-treatment',
        artificialNutrition: 'trial-period'
      },
      signatures: {
        clinicianSigned: 'yes',
        patientOrSurrogateSigned: 'yes'
      },
      note: {
        clinicalNotes: 'Goals-of-care conversation completed with patient and spouse.'
      }
    }
  },
  {
    name: 'invalid-conflict-unsigned',
    description:
      'Attempt CPR paired with Comfort-Focused AND missing clinician signature \u2014 invalid.',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'palliative-hospice'
      },
      identification: {
        patientIdentifier: 'POL-5201'
      },
      orders: {
        cprOrder: 'attempt-cpr',
        medicalInterventions: 'comfort-focused',
        artificialNutrition: 'none'
      },
      signatures: {
        clinicianSigned: 'no',
        patientOrSurrogateSigned: 'yes'
      },
      note: {
        clinicalNotes: 'Goals-of-care conversation completed with patient and spouse.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All POLST orders and signatures blank \u2014 withheld validity.',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'palliative-hospice'
      },
      identification: {
        patientIdentifier: 'POL-5201'
      },
      orders: {
        cprOrder: '',
        medicalInterventions: '',
        artificialNutrition: ''
      },
      signatures: {
        clinicianSigned: '',
        patientOrSurrogateSigned: ''
      },
      note: {
        clinicalNotes: 'Goals-of-care conversation completed with patient and spouse.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'valid-dnr-comfort': ['valid-dnr-order', 1],
  'valid-full-code': ['valid-full-code', 0],
  'invalid-conflict-unsigned': ['invalid-conflict-or-unsigned', 2],
  'incomplete-blank': ['', null]
};

describe('United States POLST — Portable Medical Orders scoring engine', () => {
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
