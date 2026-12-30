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
  warfarin: {
    totalInrTests: null,
    testsInRange: null,
    latestInr: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'adequate-80',
    description: '8 of 10 tests in range, latest INR 2.4 -> 80% TTR.',
    state: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'anticoagulation-clinic'
      },
      identification: {
        patientIdentifier: 'INR-9401'
      },
      warfarin: {
        totalInrTests: 10,
        testsInRange: 8,
        latestInr: 2.4
      },
      note: {
        clinicalNotes: 'Stable target 2.0\u20133.0.'
      }
    }
  },
  {
    name: 'poor-control-50',
    description: '5 of 10 tests in range, latest INR 1.7 -> 50% TTR (DOAC review flag).',
    state: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'anticoagulation-clinic'
      },
      identification: {
        patientIdentifier: 'INR-9401'
      },
      warfarin: {
        totalInrTests: 10,
        testsInRange: 5,
        latestInr: 1.7
      },
      note: {
        clinicalNotes: 'Stable target 2.0\u20133.0.'
      }
    }
  },
  {
    name: 'critical-inr-7-4',
    description: '4 of 10 in range, latest INR 7.4 -> urgent vitamin K/withhold + poor TTR.',
    state: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'anticoagulation-clinic'
      },
      identification: {
        patientIdentifier: 'INR-9401'
      },
      warfarin: {
        totalInrTests: 10,
        testsInRange: 4,
        latestInr: 7.4
      },
      note: {
        clinicalNotes: 'Stable target 2.0\u20133.0.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank INR inputs \u2014 withheld adequate control.',
    state: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'anticoagulation-clinic'
      },
      identification: {
        patientIdentifier: 'INR-9401'
      },
      warfarin: {
        totalInrTests: null,
        testsInRange: null,
        latestInr: null
      },
      note: {
        clinicalNotes: 'Stable target 2.0\u20133.0.'
      }
    }
  }
];

describe('Warfarin Time in Therapeutic Range (TTR %) & INR Safety Calculator scoring engine', () => {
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
