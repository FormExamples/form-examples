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
  fourTs: {
    thrombocytopenia: '',
    timing: '',
    thrombosis: '',
    otherCauses: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-probability-0',
    description: 'Early platelet drop with definite sepsis \u2014 4Ts 0, HIT unlikely.',
    state: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'HAE-1001'
      },
      fourTs: {
        thrombocytopenia: 'drop-under-30-or-nadir-under-10',
        timing: 'within-4d-no-recent-exposure',
        thrombosis: 'none',
        otherCauses: 'definite'
      },
      note: {
        clinicalNotes: 'Sepsis-related thrombocytopenia on day 2 of admission.'
      }
    }
  },
  {
    name: 'intermediate-probability-4',
    description: '40% drop around day 7, suspected clot, possible other cause \u2014 4Ts 4.',
    state: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'HAE-1001'
      },
      fourTs: {
        thrombocytopenia: 'drop-30-to-50-or-nadir-10-19',
        timing: 'consistent-unclear-or-after-10d',
        thrombosis: 'progressive-recurrent-or-suspected',
        otherCauses: 'possible'
      },
      note: {
        clinicalNotes: 'Sepsis-related thrombocytopenia on day 2 of admission.'
      }
    }
  },
  {
    name: 'high-probability-8',
    description:
      '>50% platelet drop day 7, new DVT, no other cause \u2014 4Ts 8, stop heparin immediately.',
    state: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'HAE-1001'
      },
      fourTs: {
        thrombocytopenia: 'drop-over-50-nadir-20',
        timing: 'days-5-to-10-or-prior-30d',
        thrombosis: 'new-thrombosis-or-skin-necrosis',
        otherCauses: 'none-apparent'
      },
      note: {
        clinicalNotes: 'Sepsis-related thrombocytopenia on day 2 of admission.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All 4Ts criteria unanswered \u2014 withheld low-probability result.',
    state: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'HAE-1001'
      },
      fourTs: {
        thrombocytopenia: '',
        timing: '',
        thrombosis: '',
        otherCauses: ''
      },
      note: {
        clinicalNotes: 'Sepsis-related thrombocytopenia on day 2 of admission.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-probability-0': ['low-probability', 0],
  'intermediate-probability-4': ['intermediate-probability', 4],
  'high-probability-8': ['high-probability', 8],
  'incomplete-blank': ['', null]
};

describe('4Ts Score for Heparin-Induced Thrombocytopenia (HIT) scoring engine', () => {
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
