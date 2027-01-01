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
  basdai: {
    q1Fatigue: null,
    q2SpinalPain: null,
    q3PeripheralPain: null,
    q4Enthesitis: null,
    q5StiffnessSeverity: null,
    q6StiffnessDuration: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-activity-1-6',
    description: 'BASDAI 1.6 \u2014 low axial SpA activity.',
    state: {
      context: {
        clinicianName: 'Dr A. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'rheumatology'
      },
      identification: {
        patientIdentifier: 'SPA-5401'
      },
      basdai: {
        q1Fatigue: 2,
        q2SpinalPain: 2,
        q3PeripheralPain: 1,
        q4Enthesitis: 1,
        q5StiffnessSeverity: 2,
        q6StiffnessDuration: 2
      },
      note: {
        clinicalNotes: 'Well-controlled axial SpA with daily exercise.'
      }
    }
  },
  {
    name: 'active-biologic-5-4',
    description: 'BASDAI 5.4 \u2014 active disease meeting >=4.0 threshold.',
    state: {
      context: {
        clinicianName: 'Dr A. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'rheumatology'
      },
      identification: {
        patientIdentifier: 'SPA-5401'
      },
      basdai: {
        q1Fatigue: 6,
        q2SpinalPain: 6,
        q3PeripheralPain: 4,
        q4Enthesitis: 5,
        q5StiffnessSeverity: 6,
        q6StiffnessDuration: 6
      },
      note: {
        clinicalNotes: 'Well-controlled axial SpA with daily exercise.'
      }
    }
  },
  {
    name: 'severe-8-2',
    description: 'BASDAI 8.2 \u2014 severe axial SpA flare.',
    state: {
      context: {
        clinicianName: 'Dr A. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'rheumatology'
      },
      identification: {
        patientIdentifier: 'SPA-5401'
      },
      basdai: {
        q1Fatigue: 8,
        q2SpinalPain: 9,
        q3PeripheralPain: 7,
        q4Enthesitis: 8,
        q5StiffnessSeverity: 9,
        q6StiffnessDuration: 9
      },
      note: {
        clinicalNotes: 'Well-controlled axial SpA with daily exercise.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank BASDAI items \u2014 withheld low-activity band.',
    state: {
      context: {
        clinicianName: 'Dr A. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'rheumatology'
      },
      identification: {
        patientIdentifier: 'SPA-5401'
      },
      basdai: {
        q1Fatigue: null,
        q2SpinalPain: null,
        q3PeripheralPain: null,
        q4Enthesitis: null,
        q5StiffnessSeverity: null,
        q6StiffnessDuration: null
      },
      note: {
        clinicalNotes: 'Well-controlled axial SpA with daily exercise.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-activity-1-6': ['low-disease-activity', 1.6],
  'active-biologic-5-4': ['active-disease-biologic-threshold', 5.4],
  'severe-8-2': ['severe-disease-activity', 8.2],
  'incomplete-blank': ['', null]
};

describe('BASDAI \u2014 Bath Ankylosing Spondylitis Disease Activity Index scoring engine', () => {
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
