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
  body: {
    heightCm: null,
    actualWeightKg: null,
    sex: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'aligned-male',
    description: 'Male 175 cm, 72 kg -> IBW 70.5 kg, ARDS Vt 423 mL.',
    state: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'IBW-8301'
      },
      body: {
        heightCm: 175,
        actualWeightKg: 72,
        sex: 'male'
      },
      note: {
        clinicalNotes: 'Lung-protective ventilation setup.'
      }
    }
  },
  {
    name: 'underweight-female',
    description: 'Female 165 cm, 46 kg -> IBW 56.9 kg (dose on actual weight).',
    state: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'IBW-8301'
      },
      body: {
        heightCm: 165,
        actualWeightKg: 46,
        sex: 'female'
      },
      note: {
        clinicalNotes: 'Lung-protective ventilation setup.'
      }
    }
  },
  {
    name: 'obese-adjusted-bw',
    description: 'Male 180 cm, 125 kg -> IBW 75.0 kg, AdjBW 95.0 kg, ARDS Vt 450 mL.',
    state: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'IBW-8301'
      },
      body: {
        heightCm: 180,
        actualWeightKg: 125,
        sex: 'male'
      },
      note: {
        clinicalNotes: 'Lung-protective ventilation setup.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank inputs \u2014 withheld IBW clearance.',
    state: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'IBW-8301'
      },
      body: {
        heightCm: null,
        actualWeightKg: null,
        sex: ''
      },
      note: {
        clinicalNotes: 'Lung-protective ventilation setup.'
      }
    }
  }
];

describe('Ideal Body Weight (Devine), Adjusted BW & ARDS Tidal Volume Calculator scoring engine', () => {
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
