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
  chemo: {
    targetAuc: null,
    gfrMlMin: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'standard-auc5-gfr80',
    description: 'AUC 5, GFR 80 -> 525 mg standard Calvert dose.',
    state: {
      context: {
        clinicianName: 'Pharm S. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ONC-1201'
      },
      chemo: {
        targetAuc: 5,
        gfrMlMin: 80
      },
      note: {
        clinicalNotes: 'Carboplatin AUC 5 Cycle 1; measured Cr-51 EDTA GFR 80 mL/min.'
      }
    }
  },
  {
    name: 'capped-auc6-gfr150',
    description: 'AUC 6, GFR 150 -> capped at 125 mL/min = 900 mg (FDA cap flag).',
    state: {
      context: {
        clinicianName: 'Pharm S. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ONC-1201'
      },
      chemo: {
        targetAuc: 6,
        gfrMlMin: 150
      },
      note: {
        clinicalNotes: 'Carboplatin AUC 5 Cycle 1; measured Cr-51 EDTA GFR 80 mL/min.'
      }
    }
  },
  {
    name: 'severe-renal-gfr15',
    description: 'AUC 5, GFR 15 -> 200 mg with severe renal SACT hold flag.',
    state: {
      context: {
        clinicianName: 'Pharm S. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ONC-1201'
      },
      chemo: {
        targetAuc: 5,
        gfrMlMin: 15
      },
      note: {
        clinicalNotes: 'Carboplatin AUC 5 Cycle 1; measured Cr-51 EDTA GFR 80 mL/min.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank Calvert inputs \u2014 withheld dose.',
    state: {
      context: {
        clinicianName: 'Pharm S. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ONC-1201'
      },
      chemo: {
        targetAuc: null,
        gfrMlMin: null
      },
      note: {
        clinicalNotes: 'Carboplatin AUC 5 Cycle 1; measured Cr-51 EDTA GFR 80 mL/min.'
      }
    }
  }
];

describe('Carboplatin Calvert Formula AUC Dosing Calculator scoring engine', () => {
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
