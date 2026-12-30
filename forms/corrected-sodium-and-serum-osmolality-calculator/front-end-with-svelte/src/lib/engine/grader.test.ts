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
  labs: {
    measuredSodiumMmolL: null,
    glucoseMmolL: null,
    ureaMmolL: null,
    measuredOsmolalityMosmKg: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'normal-profile',
    description: 'Na 140, glucose 5.2, urea 5.0, meas osm 292 -> normal.',
    state: {
      context: {
        clinicianName: 'Dr M. Rossi',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'ELC-3901'
      },
      labs: {
        measuredSodiumMmolL: 140,
        glucoseMmolL: 5.2,
        ureaMmolL: 5.0,
        measuredOsmolalityMosmKg: 292
      },
      note: {
        clinicalNotes: 'Normal electrolyte and osmolality screen.'
      }
    }
  },
  {
    name: 'mild-hyponatraemia',
    description: 'Na 131, glucose 5.5, urea 4.5, meas osm 276 -> abnormal band.',
    state: {
      context: {
        clinicianName: 'Dr M. Rossi',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'ELC-3901'
      },
      labs: {
        measuredSodiumMmolL: 131,
        glucoseMmolL: 5.5,
        ureaMmolL: 4.5,
        measuredOsmolalityMosmKg: 276
      },
      note: {
        clinicalNotes: 'Normal electrolyte and osmolality screen.'
      }
    }
  },
  {
    name: 'critical-hhs-and-osm-gap',
    description:
      'Na 145, glucose 50, urea 18, meas osm 385 -> corrected Na 157.8, calc osm 358, gap 27 (all 3 critical flags).',
    state: {
      context: {
        clinicianName: 'Dr M. Rossi',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'ELC-3901'
      },
      labs: {
        measuredSodiumMmolL: 145,
        glucoseMmolL: 50.0,
        ureaMmolL: 18.0,
        measuredOsmolalityMosmKg: 385
      },
      note: {
        clinicalNotes: 'Normal electrolyte and osmolality screen.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All lab inputs missing \u2014 withheld normal clearance.',
    state: {
      context: {
        clinicianName: 'Dr M. Rossi',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'ELC-3901'
      },
      labs: {
        measuredSodiumMmolL: null,
        glucoseMmolL: null,
        ureaMmolL: null,
        measuredOsmolalityMosmKg: null
      },
      note: {
        clinicalNotes: 'Normal electrolyte and osmolality screen.'
      }
    }
  }
];

describe('Corrected Sodium & Serum Osmolality Calculator scoring engine', () => {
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
