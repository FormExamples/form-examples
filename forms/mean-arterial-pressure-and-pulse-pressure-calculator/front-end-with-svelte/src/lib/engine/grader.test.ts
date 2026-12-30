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
  vitals: {
    systolicBpMmHg: null,
    diastolicBpMmHg: null,
    heartRateBpm: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'normal-map-90',
    description: 'BP 120/75, HR 72 -> MAP 90, SI 0.60.',
    state: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'HD-7601'
      },
      vitals: {
        systolicBpMmHg: 120,
        diastolicBpMmHg: 75,
        heartRateBpm: 72
      },
      note: {
        clinicalNotes: 'Haemodynamically stable.'
      }
    }
  },
  {
    name: 'hypertensive-map-130',
    description: 'BP 180/105, HR 78 -> MAP 130 (hypertensive elevation).',
    state: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'HD-7601'
      },
      vitals: {
        systolicBpMmHg: 180,
        diastolicBpMmHg: 105,
        heartRateBpm: 78
      },
      note: {
        clinicalNotes: 'Haemodynamically stable.'
      }
    }
  },
  {
    name: 'septic-shock-map-57',
    description: 'BP 84/44, HR 118 -> MAP 57, SI 1.40 (both high flags).',
    state: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'HD-7601'
      },
      vitals: {
        systolicBpMmHg: 84,
        diastolicBpMmHg: 44,
        heartRateBpm: 118
      },
      note: {
        clinicalNotes: 'Haemodynamically stable.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank vitals \u2014 withheld normal perfusion clearance.',
    state: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'HD-7601'
      },
      vitals: {
        systolicBpMmHg: null,
        diastolicBpMmHg: null,
        heartRateBpm: null
      },
      note: {
        clinicalNotes: 'Haemodynamically stable.'
      }
    }
  }
];

describe('Mean Arterial Pressure (MAP), Pulse Pressure & Shock Index Calculator scoring engine', () => {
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
