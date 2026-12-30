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
  params: {
    ageYears: null,
    dosingWeightKg: null,
    serumCreatinineUmolL: null,
    sex: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'normal-male-109',
    description: '45y male, 75 kg, SCr 80 umol/L -> CrCl 109.3 mL/min.',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'REN-7001'
      },
      params: {
        ageYears: 45,
        dosingWeightKg: 75,
        serumCreatinineUmolL: 80,
        sex: 'male'
      },
      note: {
        clinicalNotes: 'DOAC initiation dosing check.'
      }
    }
  },
  {
    name: 'moderate-female-44',
    description: '76y female, 60 kg, SCr 102 umol/L -> CrCl 44.1 mL/min.',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'REN-7001'
      },
      params: {
        ageYears: 76,
        dosingWeightKg: 60,
        serumCreatinineUmolL: 102,
        sex: 'female'
      },
      note: {
        clinicalNotes: 'DOAC initiation dosing check.'
      }
    }
  },
  {
    name: 'severe-impairment-22',
    description: '80y female, 55 kg, SCr 175 umol/L -> CrCl 22.1 mL/min.',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'REN-7001'
      },
      params: {
        ageYears: 80,
        dosingWeightKg: 55,
        serumCreatinineUmolL: 175,
        sex: 'female'
      },
      note: {
        clinicalNotes: 'DOAC initiation dosing check.'
      }
    }
  },
  {
    name: 'kidney-failure-12',
    description: '78y male, 68 kg, SCr 425 umol/L -> CrCl 12.2 mL/min.',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'REN-7001'
      },
      params: {
        ageYears: 78,
        dosingWeightKg: 68,
        serumCreatinineUmolL: 425,
        sex: 'male'
      },
      note: {
        clinicalNotes: 'DOAC initiation dosing check.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank Cockcroft-Gault inputs \u2014 withheld normal clearance.',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'REN-7001'
      },
      params: {
        ageYears: null,
        dosingWeightKg: null,
        serumCreatinineUmolL: null,
        sex: ''
      },
      note: {
        clinicalNotes: 'DOAC initiation dosing check.'
      }
    }
  }
];

describe('Creatinine Clearance Calculator (Cockcroft-Gault) scoring engine', () => {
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
