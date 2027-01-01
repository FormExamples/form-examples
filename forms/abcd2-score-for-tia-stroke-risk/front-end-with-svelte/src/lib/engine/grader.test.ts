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
  abcd2: {
    age60OrOlder: '',
    bpElevated: '',
    clinicalFeatures: '',
    symptomDuration: '',
    diabetesPresent: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-risk-0',
    description: 'Under 60, normotensive, brief sensory episode, no diabetes \u2014 ABCD2 0.',
    state: {
      context: {
        clinicianName: 'Dr L. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'TIA-8201'
      },
      abcd2: {
        age60OrOlder: 'no',
        bpElevated: 'no',
        clinicalFeatures: 'other-symptoms',
        symptomDuration: 'under-10-min',
        diabetesPresent: 'no'
      },
      note: {
        clinicalNotes: 'Transient sensory symptoms, now fully resolved.'
      }
    }
  },
  {
    name: 'moderate-risk-4',
    description: 'Age >=60, BP >=140/90, speech disturbance for 25 min \u2014 ABCD2 4.',
    state: {
      context: {
        clinicianName: 'Dr L. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'TIA-8201'
      },
      abcd2: {
        age60OrOlder: 'yes',
        bpElevated: 'yes',
        clinicalFeatures: 'speech-without-weakness',
        symptomDuration: '10-to-59-min',
        diabetesPresent: 'no'
      },
      note: {
        clinicalNotes: 'Transient sensory symptoms, now fully resolved.'
      }
    }
  },
  {
    name: 'high-risk-7',
    description:
      'Age >=60, BP >=140/90, unilateral weakness lasting 90 min, diabetic \u2014 ABCD2 7.',
    state: {
      context: {
        clinicianName: 'Dr L. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'TIA-8201'
      },
      abcd2: {
        age60OrOlder: 'yes',
        bpElevated: 'yes',
        clinicalFeatures: 'unilateral-weakness',
        symptomDuration: '60-min-or-more',
        diabetesPresent: 'yes'
      },
      note: {
        clinicalNotes: 'Transient sensory symptoms, now fully resolved.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Unanswered ABCD2 items \u2014 withheld low-risk classification.',
    state: {
      context: {
        clinicianName: 'Dr L. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'TIA-8201'
      },
      abcd2: {
        age60OrOlder: '',
        bpElevated: '',
        clinicalFeatures: '',
        symptomDuration: '',
        diabetesPresent: ''
      },
      note: {
        clinicalNotes: 'Transient sensory symptoms, now fully resolved.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-risk-0': ['low-risk', 0],
  'moderate-risk-4': ['moderate-risk', 4],
  'high-risk-7': ['high-risk', 7],
  'incomplete-blank': ['', null]
};

describe('ABCD2 Score for TIA Stroke Risk scoring engine', () => {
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
