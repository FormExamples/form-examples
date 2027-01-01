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
  growth: {
    motherHeightCm: null,
    fatherHeightCm: null,
    childSex: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'standard-boy',
    description: 'Mother 164 cm, Father 178 cm, boy -> target 177.5 cm (169.0\u2013186.0 cm).',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'paediatric-endocrinology'
      },
      identification: {
        patientIdentifier: 'GRW-9701'
      },
      growth: {
        motherHeightCm: 164,
        fatherHeightCm: 178,
        childSex: 'male'
      },
      note: {
        clinicalNotes: 'Child tracking along 50th centile matching target.'
      }
    }
  },
  {
    name: 'extreme-short-girl',
    description: 'Mother 148 cm, Father 158 cm, girl -> target 146.5 cm (familial stature flag).',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'paediatric-endocrinology'
      },
      identification: {
        patientIdentifier: 'GRW-9701'
      },
      growth: {
        motherHeightCm: 148,
        fatherHeightCm: 158,
        childSex: 'female'
      },
      note: {
        clinicalNotes: 'Child tracking along 50th centile matching target.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank parental heights \u2014 withheld target height.',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'paediatric-endocrinology'
      },
      identification: {
        patientIdentifier: 'GRW-9701'
      },
      growth: {
        motherHeightCm: null,
        fatherHeightCm: null,
        childSex: ''
      },
      note: {
        clinicalNotes: 'Child tracking along 50th centile matching target.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'standard-boy': ['standard-genetic-target-range', 177.5],
  'extreme-short-girl': ['extreme-familial-target-range', 146.5],
  'incomplete-blank': ['', null]
};

describe('Mid-Parental Target Height Calculator (Tanner Formula) scoring engine', () => {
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
