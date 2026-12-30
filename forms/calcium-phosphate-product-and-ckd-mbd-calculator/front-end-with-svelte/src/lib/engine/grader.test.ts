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
  mbd: {
    correctedCalciumMmolL: null,
    serumPhosphateMmolL: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'within-targets',
    description: 'Ca 2.3, PO4 1.2 -> product 2.76 mmol2/L2 (within targets).',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'MBD-1701'
      },
      mbd: {
        correctedCalciumMmolL: 2.3,
        serumPhosphateMmolL: 1.2
      },
      note: {
        clinicalNotes: 'Monthly haemodialysis CKD-MBD bloods.'
      }
    }
  },
  {
    name: 'hyperphosphataemia-only',
    description: 'Ca 2.2, PO4 1.7 -> product 3.74 (individual PO4 elevated).',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'MBD-1701'
      },
      mbd: {
        correctedCalciumMmolL: 2.2,
        serumPhosphateMmolL: 1.7
      },
      note: {
        clinicalNotes: 'Monthly haemodialysis CKD-MBD bloods.'
      }
    }
  },
  {
    name: 'high-calcification-risk',
    description:
      'Ca 2.5, PO4 2.2 -> product 5.50 mmol2/L2 / 68.3 mg2/dL2 (high vascular calcification alert).',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'MBD-1701'
      },
      mbd: {
        correctedCalciumMmolL: 2.5,
        serumPhosphateMmolL: 2.2
      },
      note: {
        clinicalNotes: 'Monthly haemodialysis CKD-MBD bloods.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank CKD-MBD labs \u2014 withheld target clearance.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'MBD-1701'
      },
      mbd: {
        correctedCalciumMmolL: null,
        serumPhosphateMmolL: null
      },
      note: {
        clinicalNotes: 'Monthly haemodialysis CKD-MBD bloods.'
      }
    }
  }
];

describe('CKD-MBD Calcium-Phosphate Product (Ca \u00d7 PO\u2084) Calculator scoring engine', () => {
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
