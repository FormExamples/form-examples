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
        clinicianRole: 'pharmacist',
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
        clinicianRole: 'pharmacist',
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
        clinicianRole: 'pharmacist',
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
        clinicianRole: 'pharmacist',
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
      expect(result.riskBand).toBeDefined();
      expect(Array.isArray(result.firedRules)).toBe(true);
      expect(Array.isArray(result.flaggedIssues)).toBe(true);
    });
  }
});
