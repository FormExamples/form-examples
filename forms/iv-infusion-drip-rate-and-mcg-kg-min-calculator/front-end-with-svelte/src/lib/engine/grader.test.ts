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
  infusion: {
    weightKg: null,
    targetMcgKgMin: null,
    drugAmountMg: null,
    diluentVolumeMl: null,
    isVasopressorOrHighAlert: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'noradrenaline-high-alert',
    description: '75 kg, 0.1 mcg/kg/min of 4 mg/50 mL noradrenaline -> 5.63 mL/hr (high-alert).',
    state: {
      context: {
        clinicianName: 'RN J. Morales',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'INF-9301'
      },
      infusion: {
        weightKg: 75,
        targetMcgKgMin: 0.1,
        drugAmountMg: 4,
        diluentVolumeMl: 50,
        isVasopressorOrHighAlert: 'yes'
      },
      note: {
        clinicalNotes: 'Noradrenaline single-strength 4 mg in 50 mL via central line.'
      }
    }
  },
  {
    name: 'standard-infusion',
    description: '60 kg, 5 mcg/kg/min of 300 mg/250 mL -> 15.0 mL/hr (standard).',
    state: {
      context: {
        clinicianName: 'RN J. Morales',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'INF-9301'
      },
      infusion: {
        weightKg: 60,
        targetMcgKgMin: 5.0,
        drugAmountMg: 300,
        diluentVolumeMl: 250,
        isVasopressorOrHighAlert: 'no'
      },
      note: {
        clinicalNotes: 'Noradrenaline single-strength 4 mg in 50 mL via central line.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank infusion inputs \u2014 withheld pump rate.',
    state: {
      context: {
        clinicianName: 'RN J. Morales',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'INF-9301'
      },
      infusion: {
        weightKg: null,
        targetMcgKgMin: null,
        drugAmountMg: null,
        diluentVolumeMl: null,
        isVasopressorOrHighAlert: ''
      },
      note: {
        clinicalNotes: 'Noradrenaline single-strength 4 mg in 50 mL via central line.'
      }
    }
  }
];

describe('IV Infusion Pump Rate (mL/hr) & mcg/kg/min Calculator scoring engine', () => {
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
