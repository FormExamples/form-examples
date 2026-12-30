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
  dose: {
    weightKg: null,
    mgPerKgPerDay: null,
    dosesPerDay: null,
    adultMaxSingleDoseMg: null,
    suspensionMgPer5Ml: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'standard-15kg-child',
    description: '15 kg, 45 mg/kg/day TDS, 250 mg/5 mL -> 225 mg = 4.5 mL.',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'PED-9201'
      },
      dose: {
        weightKg: 15,
        mgPerKgPerDay: 45,
        dosesPerDay: 3,
        adultMaxSingleDoseMg: 500,
        suspensionMgPer5Ml: 250
      },
      note: {
        clinicalNotes: 'Amoxicillin 250 mg/5 mL oral suspension.'
      }
    }
  },
  {
    name: 'adolescent-adult-cap',
    description: '55 kg adolescent, 45 mg/kg/day TDS -> capped at 500 mg (10.0 mL).',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'PED-9201'
      },
      dose: {
        weightKg: 55,
        mgPerKgPerDay: 45,
        dosesPerDay: 3,
        adultMaxSingleDoseMg: 500,
        suspensionMgPer5Ml: 250
      },
      note: {
        clinicalNotes: 'Amoxicillin 250 mg/5 mL oral suspension.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank dosing inputs \u2014 withheld dose volume.',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'PED-9201'
      },
      dose: {
        weightKg: null,
        mgPerKgPerDay: null,
        dosesPerDay: null,
        adultMaxSingleDoseMg: null,
        suspensionMgPer5Ml: null
      },
      note: {
        clinicalNotes: 'Amoxicillin 250 mg/5 mL oral suspension.'
      }
    }
  }
];

describe('Paediatric Weight-Based Dose & Liquid Volume Calculator scoring engine', () => {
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
