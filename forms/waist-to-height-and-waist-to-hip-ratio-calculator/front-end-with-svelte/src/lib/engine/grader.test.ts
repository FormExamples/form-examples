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
  measures: {
    waistCm: null,
    hipCm: null,
    heightCm: null,
    sex: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'healthy-female',
    description: 'Waist 76, hip 96, height 170 -> WHtR 0.45, WHR 0.79 (healthy).',
    state: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'WHT-8401'
      },
      measures: {
        waistCm: 76,
        hipCm: 96,
        heightCm: 170,
        sex: 'female'
      },
      note: {
        clinicalNotes: 'Healthy waist-to-height ratio.'
      }
    }
  },
  {
    name: 'increased-male',
    description:
      'Waist 96, hip 102, height 178 -> WHtR 0.54, WHR 0.94 (WHO abdominal obesity flag).',
    state: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'WHT-8401'
      },
      measures: {
        waistCm: 96,
        hipCm: 102,
        heightCm: 178,
        sex: 'male'
      },
      note: {
        clinicalNotes: 'Healthy waist-to-height ratio.'
      }
    }
  },
  {
    name: 'high-central-adiposity',
    description: 'Waist 112, hip 114, height 172 -> WHtR 0.65, WHR 0.98 (high central adiposity).',
    state: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'WHT-8401'
      },
      measures: {
        waistCm: 112,
        hipCm: 114,
        heightCm: 172,
        sex: 'female'
      },
      note: {
        clinicalNotes: 'Healthy waist-to-height ratio.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank measurements \u2014 withheld healthy clearance.',
    state: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'WHT-8401'
      },
      measures: {
        waistCm: null,
        hipCm: null,
        heightCm: null,
        sex: ''
      },
      note: {
        clinicalNotes: 'Healthy waist-to-height ratio.'
      }
    }
  }
];

describe('Waist-to-Height Ratio (NICE NG246) & Waist-to-Hip Ratio Calculator scoring engine', () => {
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
