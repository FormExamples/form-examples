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
  gad: {
    q1Nervous: '',
    q2UncontrollableWorry: '',
    q3ExcessiveWorry: '',
    q4TroubleRelaxing: '',
    q5Restless: '',
    q6Irritable: '',
    q7Afraid: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'minimal-0',
    description: 'GAD-7 0 \u2014 minimal anxiety.',
    state: {
      context: {
        clinicianName: 'Dr R. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:15',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-4601'
      },
      gad: {
        q1Nervous: '0',
        q2UncontrollableWorry: '0',
        q3ExcessiveWorry: '0',
        q4TroubleRelaxing: '0',
        q5Restless: '0',
        q6Irritable: '0',
        q7Afraid: '0'
      },
      note: {
        clinicalNotes: 'Routine anxiety screen.'
      }
    }
  },
  {
    name: 'mild-7',
    description: 'GAD-7 7 \u2014 mild anxiety.',
    state: {
      context: {
        clinicianName: 'Dr R. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:15',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-4601'
      },
      gad: {
        q1Nervous: '1',
        q2UncontrollableWorry: '1',
        q3ExcessiveWorry: '1',
        q4TroubleRelaxing: '1',
        q5Restless: '1',
        q6Irritable: '1',
        q7Afraid: '1'
      },
      note: {
        clinicalNotes: 'Routine anxiety screen.'
      }
    }
  },
  {
    name: 'moderate-14',
    description: 'GAD-7 14 \u2014 moderate anxiety (clinical threshold flag).',
    state: {
      context: {
        clinicianName: 'Dr R. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:15',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-4601'
      },
      gad: {
        q1Nervous: '2',
        q2UncontrollableWorry: '2',
        q3ExcessiveWorry: '2',
        q4TroubleRelaxing: '2',
        q5Restless: '2',
        q6Irritable: '2',
        q7Afraid: '2'
      },
      note: {
        clinicalNotes: 'Routine anxiety screen.'
      }
    }
  },
  {
    name: 'severe-21',
    description: 'GAD-7 21 \u2014 severe anxiety.',
    state: {
      context: {
        clinicianName: 'Dr R. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:15',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-4601'
      },
      gad: {
        q1Nervous: '3',
        q2UncontrollableWorry: '3',
        q3ExcessiveWorry: '3',
        q4TroubleRelaxing: '3',
        q5Restless: '3',
        q6Irritable: '3',
        q7Afraid: '3'
      },
      note: {
        clinicalNotes: 'Routine anxiety screen.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank GAD-7 \u2014 withheld minimal clearance.',
    state: {
      context: {
        clinicianName: 'Dr R. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:15',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-4601'
      },
      gad: {
        q1Nervous: '',
        q2UncontrollableWorry: '',
        q3ExcessiveWorry: '',
        q4TroubleRelaxing: '',
        q5Restless: '',
        q6Irritable: '',
        q7Afraid: ''
      },
      note: {
        clinicalNotes: 'Routine anxiety screen.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'minimal-0': ['minimal-anxiety', 0],
  'mild-7': ['mild-anxiety', 7],
  'moderate-14': ['moderate-anxiety', 14],
  'severe-21': ['severe-anxiety', 21],
  'incomplete-blank': ['', null]
};

describe('GAD-7 Generalized Anxiety Disorder Scale scoring engine', () => {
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
