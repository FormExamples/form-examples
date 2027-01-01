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
  mrs: {
    mrsGrade: '',
    assessmentTimepoint: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'independent-mrs-0',
    description: 'mRS 0 pre-morbid baseline \u2014 no symptoms.',
    state: {
      context: {
        clinicianName: 'Dr E. Novak',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'stroke-unit'
      },
      identification: {
        patientIdentifier: 'STR-4001'
      },
      mrs: {
        mrsGrade: '0',
        assessmentTimepoint: 'pre-morbid'
      },
      note: {
        clinicalNotes: 'Independent in all daily activities post-thrombolysis.'
      }
    }
  },
  {
    name: 'independent-mrs-1',
    description: 'mRS 1 at 90-day follow-up \u2014 functionally independent.',
    state: {
      context: {
        clinicianName: 'Dr E. Novak',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'stroke-unit'
      },
      identification: {
        patientIdentifier: 'STR-4001'
      },
      mrs: {
        mrsGrade: '1',
        assessmentTimepoint: '90-day-follow-up'
      },
      note: {
        clinicalNotes: 'Independent in all daily activities post-thrombolysis.'
      }
    }
  },
  {
    name: 'independent-mrs-2',
    description: 'mRS 2 at discharge \u2014 slight disability.',
    state: {
      context: {
        clinicianName: 'Dr E. Novak',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'stroke-unit'
      },
      identification: {
        patientIdentifier: 'STR-4001'
      },
      mrs: {
        mrsGrade: '2',
        assessmentTimepoint: 'discharge'
      },
      note: {
        clinicalNotes: 'Independent in all daily activities post-thrombolysis.'
      }
    }
  },
  {
    name: 'moderate-mrs-3',
    description: 'mRS 3 \u2014 moderate disability.',
    state: {
      context: {
        clinicianName: 'Dr E. Novak',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'stroke-unit'
      },
      identification: {
        patientIdentifier: 'STR-4001'
      },
      mrs: {
        mrsGrade: '3',
        assessmentTimepoint: 'discharge'
      },
      note: {
        clinicalNotes: 'Independent in all daily activities post-thrombolysis.'
      }
    }
  },
  {
    name: 'severe-mrs-4',
    description: 'mRS 4 \u2014 moderately severe disability with dependency flag.',
    state: {
      context: {
        clinicianName: 'Dr E. Novak',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'stroke-unit'
      },
      identification: {
        patientIdentifier: 'STR-4001'
      },
      mrs: {
        mrsGrade: '4',
        assessmentTimepoint: 'discharge'
      },
      note: {
        clinicalNotes: 'Independent in all daily activities post-thrombolysis.'
      }
    }
  },
  {
    name: 'severe-mrs-5',
    description: 'mRS 5 \u2014 severe disability.',
    state: {
      context: {
        clinicianName: 'Dr E. Novak',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'stroke-unit'
      },
      identification: {
        patientIdentifier: 'STR-4001'
      },
      mrs: {
        mrsGrade: '5',
        assessmentTimepoint: '90-day-follow-up'
      },
      note: {
        clinicalNotes: 'Independent in all daily activities post-thrombolysis.'
      }
    }
  },
  {
    name: 'deceased-mrs-6',
    description: 'mRS 6 \u2014 deceased.',
    state: {
      context: {
        clinicianName: 'Dr E. Novak',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'stroke-unit'
      },
      identification: {
        patientIdentifier: 'STR-4001'
      },
      mrs: {
        mrsGrade: '6',
        assessmentTimepoint: '90-day-follow-up'
      },
      note: {
        clinicalNotes: 'Independent in all daily activities post-thrombolysis.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank mRS fields \u2014 withheld functional clearance.',
    state: {
      context: {
        clinicianName: 'Dr E. Novak',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'stroke-unit'
      },
      identification: {
        patientIdentifier: 'STR-4001'
      },
      mrs: {
        mrsGrade: '',
        assessmentTimepoint: ''
      },
      note: {
        clinicalNotes: 'Independent in all daily activities post-thrombolysis.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'independent-mrs-0': ['functional-independence', 0],
  'independent-mrs-1': ['functional-independence', 1],
  'independent-mrs-2': ['functional-independence', 2],
  'moderate-mrs-3': ['moderate-disability', 3],
  'severe-mrs-4': ['severe-dependency', 4],
  'severe-mrs-5': ['severe-dependency', 5],
  'deceased-mrs-6': ['deceased', 6],
  'incomplete-blank': ['', null]
};

describe('Modified Rankin Scale (mRS) for Neurologic Disability scoring engine', () => {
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
