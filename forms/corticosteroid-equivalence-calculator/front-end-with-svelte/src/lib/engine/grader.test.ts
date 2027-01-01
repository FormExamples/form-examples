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
  steroid: {
    corticosteroidAgent: '',
    dailyDoseMg: null,
    durationWeeks: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'physiologic-hydrocortisone',
    description: 'Hydrocortisone 20 mg/day for 1 week -> 5 mg pred eq.',
    state: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'STR-9101'
      },
      steroid: {
        corticosteroidAgent: 'hydrocortisone',
        dailyDoseMg: 20,
        durationWeeks: 1
      },
      note: {
        clinicalNotes: 'Physiologic glucocorticoid equivalence check.'
      }
    }
  },
  {
    name: 'short-course-asthma-pred',
    description: 'Prednisolone 30 mg/day for 1 week -> short-course moderate.',
    state: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'STR-9101'
      },
      steroid: {
        corticosteroidAgent: 'prednisolone',
        dailyDoseMg: 30,
        durationWeeks: 1
      },
      note: {
        clinicalNotes: 'Physiologic glucocorticoid equivalence check.'
      }
    }
  },
  {
    name: 'prolonged-dexamethasone',
    description:
      'Dexamethasone 6 mg/day for 6 weeks -> 40 mg pred eq + Steroid Emergency Card alert.',
    state: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'STR-9101'
      },
      steroid: {
        corticosteroidAgent: 'dexamethasone',
        dailyDoseMg: 6,
        durationWeeks: 6
      },
      note: {
        clinicalNotes: 'Physiologic glucocorticoid equivalence check.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank steroid inputs \u2014 withheld physiologic clearance.',
    state: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'STR-9101'
      },
      steroid: {
        corticosteroidAgent: '',
        dailyDoseMg: null,
        durationWeeks: null
      },
      note: {
        clinicalNotes: 'Physiologic glucocorticoid equivalence check.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'physiologic-hydrocortisone': ['physiologic-or-low-dose', 5],
  'short-course-asthma-pred': ['short-course-moderate-steroid', 30],
  'prolonged-dexamethasone': ['supraphysiologic-adrenal-risk', 40],
  'incomplete-blank': ['', null]
};

describe('Systemic Corticosteroid Dose Equivalence & Adrenal Safety Calculator scoring engine', () => {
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

describe('published cut-offs', () => {
  it('40 mg for 2 weeks needs a steroid card', () => {
    const result = calculateGrade({
      ...blankState,
      steroid: {
        ...blankState.steroid,
        corticosteroidAgent: 'prednisolone',
        dailyDoseMg: 40,
        durationWeeks: 2
      }
    } as never);
    expect(result.score).toBe(40);
    expect(result.riskBand).toBe('supraphysiologic-adrenal-risk');
    expect((result.flaggedIssues ?? []).map((f) => f.id)).toEqual(['F-STR-HPA-001']);
  });

  it('40 mg for 1 week is not longer than 1 week', () => {
    const result = calculateGrade({
      ...blankState,
      steroid: {
        ...blankState.steroid,
        corticosteroidAgent: 'prednisolone',
        dailyDoseMg: 40,
        durationWeeks: 1
      }
    } as never);
    expect(result.score).toBe(40);
    expect(result.riskBand).toBe('supraphysiologic-adrenal-risk');
    expect((result.flaggedIssues ?? []).map((f) => f.id)).toEqual([]);
  });

  it('39 mg for 2 weeks raises no card flag', () => {
    const result = calculateGrade({
      ...blankState,
      steroid: {
        ...blankState.steroid,
        corticosteroidAgent: 'prednisolone',
        dailyDoseMg: 39,
        durationWeeks: 2
      }
    } as never);
    expect(result.score).toBe(39);
    expect(result.riskBand).toBe('short-course-moderate-steroid');
    expect((result.flaggedIssues ?? []).map((f) => f.id)).toEqual([]);
  });
});
