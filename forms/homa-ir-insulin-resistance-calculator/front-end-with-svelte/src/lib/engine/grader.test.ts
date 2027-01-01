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
  metabolic: {
    fastingGlucoseMmolL: null,
    fastingInsulinMuL: null,
    fastingConfirmed: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'normal-1-28',
    description: 'Fasting glucose 4.8, insulin 6.0 -> HOMA-IR 1.28.',
    state: {
      context: {
        clinicianName: 'Dr M. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'endocrinology'
      },
      identification: {
        patientIdentifier: 'HOM-8501'
      },
      metabolic: {
        fastingGlucoseMmolL: 4.8,
        fastingInsulinMuL: 6.0,
        fastingConfirmed: 'yes'
      },
      note: {
        clinicalNotes: 'Normal fasting metabolic profile.'
      }
    }
  },
  {
    name: 'early-ir-2-44',
    description: 'Fasting glucose 5.5, insulin 10.0 -> HOMA-IR 2.44.',
    state: {
      context: {
        clinicianName: 'Dr M. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'endocrinology'
      },
      identification: {
        patientIdentifier: 'HOM-8501'
      },
      metabolic: {
        fastingGlucoseMmolL: 5.5,
        fastingInsulinMuL: 10.0,
        fastingConfirmed: 'yes'
      },
      note: {
        clinicalNotes: 'Normal fasting metabolic profile.'
      }
    }
  },
  {
    name: 'significant-ir-5-33',
    description: 'Fasting glucose 6.0, insulin 20.0 -> HOMA-IR 5.33.',
    state: {
      context: {
        clinicianName: 'Dr M. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'endocrinology'
      },
      identification: {
        patientIdentifier: 'HOM-8501'
      },
      metabolic: {
        fastingGlucoseMmolL: 6.0,
        fastingInsulinMuL: 20.0,
        fastingConfirmed: 'yes'
      },
      note: {
        clinicalNotes: 'Normal fasting metabolic profile.'
      }
    }
  },
  {
    name: 'non-fasting-invalid',
    description: 'Non-fasting sample -> flagged invalid for repeat fasting draw.',
    state: {
      context: {
        clinicianName: 'Dr M. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'endocrinology'
      },
      identification: {
        patientIdentifier: 'HOM-8501'
      },
      metabolic: {
        fastingGlucoseMmolL: 8.0,
        fastingInsulinMuL: 35.0,
        fastingConfirmed: 'no'
      },
      note: {
        clinicalNotes: 'Normal fasting metabolic profile.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank inputs \u2014 withheld normal clearance.',
    state: {
      context: {
        clinicianName: 'Dr M. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'endocrinology'
      },
      identification: {
        patientIdentifier: 'HOM-8501'
      },
      metabolic: {
        fastingGlucoseMmolL: null,
        fastingInsulinMuL: null,
        fastingConfirmed: ''
      },
      note: {
        clinicalNotes: 'Normal fasting metabolic profile.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'normal-1-28': ['normal-insulin-sensitivity', 1.28],
  'early-ir-2-44': ['early-insulin-resistance', 2.44],
  'significant-ir-5-33': ['significant-insulin-resistance', 5.33],
  'non-fasting-invalid': ['non-fasting-repeat-required', 12.44],
  'incomplete-blank': ['', null]
};

describe('HOMA-IR Insulin Resistance Calculator scoring engine', () => {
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
