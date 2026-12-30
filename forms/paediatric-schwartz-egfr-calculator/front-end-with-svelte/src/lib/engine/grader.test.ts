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
  renal: {
    heightCm: null,
    serumCreatinineUmolL: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'normal-g1',
    description: '120 cm, SCr 40 umol/L -> eGFR 109.5 (G1).',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'PED-9801'
      },
      renal: {
        heightCm: 120,
        serumCreatinineUmolL: 40
      },
      note: {
        clinicalNotes: 'Normal paediatric renal screen.'
      }
    }
  },
  {
    name: 'mild-g2',
    description: '120 cm, SCr 60 umol/L -> eGFR 73.0 (G2).',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'PED-9801'
      },
      renal: {
        heightCm: 120,
        serumCreatinineUmolL: 60
      },
      note: {
        clinicalNotes: 'Normal paediatric renal screen.'
      }
    }
  },
  {
    name: 'moderate-g3',
    description: '120 cm, SCr 100 umol/L -> eGFR 43.8 (G3).',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'PED-9801'
      },
      renal: {
        heightCm: 120,
        serumCreatinineUmolL: 100
      },
      note: {
        clinicalNotes: 'Normal paediatric renal screen.'
      }
    }
  },
  {
    name: 'severe-g4',
    description: '120 cm, SCr 200 umol/L -> eGFR 21.9 (G4 urgent nephrology).',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'PED-9801'
      },
      renal: {
        heightCm: 120,
        serumCreatinineUmolL: 200
      },
      note: {
        clinicalNotes: 'Normal paediatric renal screen.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank Schwartz inputs \u2014 withheld G1 clearance.',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'PED-9801'
      },
      renal: {
        heightCm: null,
        serumCreatinineUmolL: null
      },
      note: {
        clinicalNotes: 'Normal paediatric renal screen.'
      }
    }
  }
];

describe('Paediatric eGFR Calculator (Bedside Schwartz Equation) scoring engine', () => {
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
