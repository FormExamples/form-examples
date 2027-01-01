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
    sex: '',
    heightCm: null,
    neckCm: null,
    waistCm: null,
    hipCm: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'healthy-male',
    description: 'Male 178 cm, neck 38, waist 84 -> ~14.5% (healthy).',
    state: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'sports-medicine'
      },
      identification: {
        patientIdentifier: 'BFP-8701'
      },
      body: {
        sex: 'male',
        heightCm: 178,
        neckCm: 38,
        waistCm: 84,
        hipCm: 96
      },
      note: {
        clinicalNotes: 'Athletic fitness assessment.'
      }
    }
  },
  {
    name: 'elevated-female',
    description: 'Female 164 cm, neck 34, waist 92, hip 108 -> ~35% (elevated).',
    state: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'sports-medicine'
      },
      identification: {
        patientIdentifier: 'BFP-8701'
      },
      body: {
        sex: 'female',
        heightCm: 164,
        neckCm: 34,
        waistCm: 92,
        hipCm: 108
      },
      note: {
        clinicalNotes: 'Athletic fitness assessment.'
      }
    }
  },
  {
    name: 'low-essential-fat-female',
    description: 'Female 172 cm, neck 34, waist 60, hip 82 -> <13% (RED-S alert).',
    state: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'sports-medicine'
      },
      identification: {
        patientIdentifier: 'BFP-8701'
      },
      body: {
        sex: 'female',
        heightCm: 172,
        neckCm: 34,
        waistCm: 60,
        hipCm: 82
      },
      note: {
        clinicalNotes: 'Athletic fitness assessment.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank body measurements \u2014 withheld healthy clearance.',
    state: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'sports-medicine'
      },
      identification: {
        patientIdentifier: 'BFP-8701'
      },
      body: {
        sex: '',
        heightCm: null,
        neckCm: null,
        waistCm: null,
        hipCm: null
      },
      note: {
        clinicalNotes: 'Athletic fitness assessment.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'healthy-male': ['healthy-fitness-range', 15.7],
  'elevated-female': ['elevated-body-fat-obesity-range', 41],
  'low-essential-fat-female': ['below-essential-fat-floor', 9.2],
  'incomplete-blank': ['', null]
};

describe('US Navy Circumference Body Fat Percentage Calculator scoring engine', () => {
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
