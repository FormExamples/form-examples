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
  asrs: {
    a1WrapUpDetails: '',
    a2Organization: '',
    a3Appointments: '',
    a4AvoidThoughtTasks: '',
    a5Fidget: '',
    a6OverlyActive: '',
    partBShadedCount: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'unlikely-0',
    description: '0 Part A positive items \u2014 negative ADHD screen.',
    state: {
      context: {
        clinicianName: 'Dr P. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'ADH-4801'
      },
      asrs: {
        a1WrapUpDetails: 'never',
        a2Organization: 'never',
        a3Appointments: 'never',
        a4AvoidThoughtTasks: 'never',
        a5Fidget: 'never',
        a6OverlyActive: 'never',
        partBShadedCount: '0-to-3'
      },
      note: {
        clinicalNotes: 'Negative Part A adult ADHD screen.'
      }
    }
  },
  {
    name: 'borderline-3',
    description: '3 Part A positive items (Q1\u2013Q3 Sometimes) \u2014 borderline.',
    state: {
      context: {
        clinicianName: 'Dr P. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'ADH-4801'
      },
      asrs: {
        a1WrapUpDetails: 'sometimes',
        a2Organization: 'sometimes',
        a3Appointments: 'sometimes',
        a4AvoidThoughtTasks: 'rarely',
        a5Fidget: 'rarely',
        a6OverlyActive: 'rarely',
        partBShadedCount: '4-to-7'
      },
      note: {
        clinicalNotes: 'Negative Part A adult ADHD screen.'
      }
    }
  },
  {
    name: 'positive-often-6',
    description: '6 Part A positive items (Often) \u2014 highly consistent with adult ADHD.',
    state: {
      context: {
        clinicianName: 'Dr P. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'ADH-4801'
      },
      asrs: {
        a1WrapUpDetails: 'often',
        a2Organization: 'often',
        a3Appointments: 'often',
        a4AvoidThoughtTasks: 'often',
        a5Fidget: 'often',
        a6OverlyActive: 'often',
        partBShadedCount: '8-to-12'
      },
      note: {
        clinicalNotes: 'Negative Part A adult ADHD screen.'
      }
    }
  },
  {
    name: 'positive-very-often-6',
    description: '6 Part A positive items (Very Often).',
    state: {
      context: {
        clinicianName: 'Dr P. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'ADH-4801'
      },
      asrs: {
        a1WrapUpDetails: 'very-often',
        a2Organization: 'very-often',
        a3Appointments: 'very-often',
        a4AvoidThoughtTasks: 'very-often',
        a5Fidget: 'very-often',
        a6OverlyActive: 'very-often',
        partBShadedCount: '8-to-12'
      },
      note: {
        clinicalNotes: 'Negative Part A adult ADHD screen.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank ASRS \u2014 withheld negative clearance.',
    state: {
      context: {
        clinicianName: 'Dr P. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'ADH-4801'
      },
      asrs: {
        a1WrapUpDetails: '',
        a2Organization: '',
        a3Appointments: '',
        a4AvoidThoughtTasks: '',
        a5Fidget: '',
        a6OverlyActive: '',
        partBShadedCount: ''
      },
      note: {
        clinicalNotes: 'Negative Part A adult ADHD screen.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'unlikely-0': ['unlikely-adult-adhd', 0],
  'borderline-3': ['borderline-adhd-screen', 3],
  'positive-often-6': ['highly-consistent-with-adhd', 6],
  'positive-very-often-6': ['highly-consistent-with-adhd', 6],
  'incomplete-blank': ['', null]
};

describe('WHO Adult ADHD Self-Report Scale (ASRS v1.1) scoring engine', () => {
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
