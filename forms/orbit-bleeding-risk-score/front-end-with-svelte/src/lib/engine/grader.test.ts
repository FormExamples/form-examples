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
  orbit: {
    olderAge75: '',
    reducedHbAnaemia: '',
    bleedingHistory: '',
    insufficientKidney: '',
    antiplateletTherapy: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-risk-zero',
    description: 'ORBIT 0 \u2014 low bleeding risk.',
    state: {
      context: {
        clinicianName: 'Dr F. Ahmed',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'cardiology'
      },
      identification: {
        patientIdentifier: 'AF-3701'
      },
      orbit: {
        olderAge75: 'no',
        reducedHbAnaemia: 'no',
        bleedingHistory: 'no',
        insufficientKidney: 'no',
        antiplateletTherapy: 'no'
      },
      note: {
        clinicalNotes: 'New non-valvular AF, initiating DOAC.'
      }
    }
  },
  {
    name: 'medium-risk-3',
    description: 'ORBIT 3 \u2014 age >=75 + anaemia.',
    state: {
      context: {
        clinicianName: 'Dr F. Ahmed',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'cardiology'
      },
      identification: {
        patientIdentifier: 'AF-3701'
      },
      orbit: {
        olderAge75: 'yes',
        reducedHbAnaemia: 'yes',
        bleedingHistory: 'no',
        insufficientKidney: 'no',
        antiplateletTherapy: 'no'
      },
      note: {
        clinicalNotes: 'New non-valvular AF, initiating DOAC.'
      }
    }
  },
  {
    name: 'high-risk-all-7',
    description: 'ORBIT 7 \u2014 all predictors present.',
    state: {
      context: {
        clinicianName: 'Dr F. Ahmed',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'cardiology'
      },
      identification: {
        patientIdentifier: 'AF-3701'
      },
      orbit: {
        olderAge75: 'yes',
        reducedHbAnaemia: 'yes',
        bleedingHistory: 'yes',
        insufficientKidney: 'yes',
        antiplateletTherapy: 'yes'
      },
      note: {
        clinicalNotes: 'New non-valvular AF, initiating DOAC.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All ORBIT fields blank \u2014 withheld clearance.',
    state: {
      context: {
        clinicianName: 'Dr F. Ahmed',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'cardiology'
      },
      identification: {
        patientIdentifier: 'AF-3701'
      },
      orbit: {
        olderAge75: '',
        reducedHbAnaemia: '',
        bleedingHistory: '',
        insufficientKidney: '',
        antiplateletTherapy: ''
      },
      note: {
        clinicalNotes: 'New non-valvular AF, initiating DOAC.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-risk-zero': ['low-bleeding-risk', 0],
  'medium-risk-3': ['medium-bleeding-risk', 3],
  'high-risk-all-7': ['high-bleeding-risk', 7],
  'incomplete-blank': ['', null]
};

describe('ORBIT-AF Bleeding Risk Score scoring engine', () => {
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
