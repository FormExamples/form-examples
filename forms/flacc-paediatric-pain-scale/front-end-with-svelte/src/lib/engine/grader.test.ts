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
  flacc: {
    face: '',
    legs: '',
    activity: '',
    cry: '',
    consolability: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'comfortable-0',
    description: 'Child sleeping peacefully \u2014 FLACC 0.',
    state: {
      context: {
        clinicianName: 'Nurse T. Adams',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'paediatric-ward'
      },
      identification: {
        patientIdentifier: 'PED-1301'
      },
      flacc: {
        face: '0',
        legs: '0',
        activity: '0',
        cry: '0',
        consolability: '0'
      },
      note: {
        clinicalNotes: 'Child resting peacefully.'
      }
    }
  },
  {
    name: 'mild-2',
    description: 'Occasional grimace and whimpering \u2014 FLACC 2.',
    state: {
      context: {
        clinicianName: 'Nurse T. Adams',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'paediatric-ward'
      },
      identification: {
        patientIdentifier: 'PED-1301'
      },
      flacc: {
        face: '1',
        legs: '0',
        activity: '0',
        cry: '1',
        consolability: '0'
      },
      note: {
        clinicalNotes: 'Child resting peacefully.'
      }
    }
  },
  {
    name: 'moderate-5',
    description: 'All five items rated 1 \u2014 FLACC 5, moderate pain.',
    state: {
      context: {
        clinicianName: 'Nurse T. Adams',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'paediatric-ward'
      },
      identification: {
        patientIdentifier: 'PED-1301'
      },
      flacc: {
        face: '1',
        legs: '1',
        activity: '1',
        cry: '1',
        consolability: '1'
      },
      note: {
        clinicalNotes: 'Child resting peacefully.'
      }
    }
  },
  {
    name: 'severe-10',
    description: 'All five items rated 2 \u2014 FLACC 10, severe pain.',
    state: {
      context: {
        clinicianName: 'Nurse T. Adams',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'paediatric-ward'
      },
      identification: {
        patientIdentifier: 'PED-1301'
      },
      flacc: {
        face: '2',
        legs: '2',
        activity: '2',
        cry: '2',
        consolability: '2'
      },
      note: {
        clinicalNotes: 'Child resting peacefully.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All five items unanswered \u2014 withheld comfortable rating.',
    state: {
      context: {
        clinicianName: 'Nurse T. Adams',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'paediatric-ward'
      },
      identification: {
        patientIdentifier: 'PED-1301'
      },
      flacc: {
        face: '',
        legs: '',
        activity: '',
        cry: '',
        consolability: ''
      },
      note: {
        clinicalNotes: 'Child resting peacefully.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'comfortable-0': ['relaxed-comfortable', 0],
  'mild-2': ['mild-discomfort', 2],
  'moderate-5': ['moderate-pain', 5],
  'severe-10': ['severe-discomfort', 10],
  'incomplete-blank': ['', null]
};

describe('FLACC Paediatric Pain Scale scoring engine', () => {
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
