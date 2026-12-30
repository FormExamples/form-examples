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
  abg: {
    bicarbonateMmolL: null,
    actualPaco2MmHg: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'appropriate-compensation',
    description: 'HCO3 14, PaCO2 29 -> expected 29 (27\u201331) appropriate compensation.',
    state: {
      context: {
        clinicianName: 'Dr L. Meyer',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ABG-7401'
      },
      abg: {
        bicarbonateMmolL: 14,
        actualPaco2MmHg: 29
      },
      note: {
        clinicalNotes: 'DKA with appropriate Kussmaul compensation.'
      }
    }
  },
  {
    name: 'mixed-resp-alkalosis',
    description: 'HCO3 14, PaCO2 20 -> mixed primary respiratory alkalosis (e.g. salicylate).',
    state: {
      context: {
        clinicianName: 'Dr L. Meyer',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ABG-7401'
      },
      abg: {
        bicarbonateMmolL: 14,
        actualPaco2MmHg: 20
      },
      note: {
        clinicalNotes: 'DKA with appropriate Kussmaul compensation.'
      }
    }
  },
  {
    name: 'mixed-resp-acidosis',
    description: 'HCO3 14, PaCO2 42 -> mixed respiratory acidosis / ventilatory fatigue.',
    state: {
      context: {
        clinicianName: 'Dr L. Meyer',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ABG-7401'
      },
      abg: {
        bicarbonateMmolL: 14,
        actualPaco2MmHg: 42
      },
      note: {
        clinicalNotes: 'DKA with appropriate Kussmaul compensation.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank ABG \u2014 withheld compensation clearance.',
    state: {
      context: {
        clinicianName: 'Dr L. Meyer',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ABG-7401'
      },
      abg: {
        bicarbonateMmolL: null,
        actualPaco2MmHg: null
      },
      note: {
        clinicalNotes: 'DKA with appropriate Kussmaul compensation.'
      }
    }
  }
];

describe("Winter's Formula Calculator for Metabolic Acidosis scoring engine", () => {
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
