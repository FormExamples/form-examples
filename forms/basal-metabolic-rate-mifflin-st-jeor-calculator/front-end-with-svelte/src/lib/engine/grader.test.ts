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
  nutrition: {
    ageYears: null,
    weightKg: null,
    heightCm: null,
    sex: '',
    activityLevel: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'standard-adult-male',
    description: '35y male, 70 kg, 175 cm, moderately active -> TDEE 2517 kcal.',
    state: {
      context: {
        clinicianName: 'RD H. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'dietetics'
      },
      identification: {
        patientIdentifier: 'NUT-8201'
      },
      nutrition: {
        ageYears: 35,
        weightKg: 70,
        heightCm: 175,
        sex: 'male',
        activityLevel: 'moderately-active'
      },
      note: {
        clinicalNotes: 'Weight maintenance nutrition consult.'
      }
    }
  },
  {
    name: 'underweight-low-tdee',
    description:
      '72y female, 45 kg, 165 cm, sedentary -> BMI 16.5, TDEE 1272 kcal + refeeding flag.',
    state: {
      context: {
        clinicianName: 'RD H. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'dietetics'
      },
      identification: {
        patientIdentifier: 'NUT-8201'
      },
      nutrition: {
        ageYears: 72,
        weightKg: 45,
        heightCm: 165,
        sex: 'female',
        activityLevel: 'sedentary'
      },
      note: {
        clinicalNotes: 'Weight maintenance nutrition consult.'
      }
    }
  },
  {
    name: 'athlete-high-tdee',
    description: '26y male, 82 kg, 185 cm, very active -> TDEE 3193 kcal.',
    state: {
      context: {
        clinicianName: 'RD H. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'dietetics'
      },
      identification: {
        patientIdentifier: 'NUT-8201'
      },
      nutrition: {
        ageYears: 26,
        weightKg: 82,
        heightCm: 185,
        sex: 'male',
        activityLevel: 'very-active'
      },
      note: {
        clinicalNotes: 'Weight maintenance nutrition consult.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank nutrition inputs \u2014 withheld TDEE.',
    state: {
      context: {
        clinicianName: 'RD H. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'dietetics'
      },
      identification: {
        patientIdentifier: 'NUT-8201'
      },
      nutrition: {
        ageYears: null,
        weightKg: null,
        heightCm: null,
        sex: '',
        activityLevel: ''
      },
      note: {
        clinicalNotes: 'Weight maintenance nutrition consult.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'standard-adult-male': ['standard-energy-requirement', 2517],
  'underweight-low-tdee': ['low-energy-requirement', 1152],
  'athlete-high-tdee': ['high-energy-requirement', 3193],
  'incomplete-blank': ['', null]
};

describe('Basal Metabolic Rate (Mifflin-St Jeor) & TDEE Calculator scoring engine', () => {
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
