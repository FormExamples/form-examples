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
  glycaemia: {
    hba1cIfccMmolMol: null,
    alteredRbcTurnover: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'normal-36',
    description: 'IFCC 36 mmol/mol -> 5.4% DCCT, eAG 6.1 mmol/L.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'A1C-8601'
      },
      glycaemia: {
        hba1cIfccMmolMol: 36,
        alteredRbcTurnover: 'no'
      },
      note: {
        clinicalNotes: 'Normal annual HbA1c.'
      }
    }
  },
  {
    name: 'prediabetes-45',
    description: 'IFCC 45 mmol/mol -> 6.3% DCCT, eAG 7.4 mmol/L (prediabetes).',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'A1C-8601'
      },
      glycaemia: {
        hba1cIfccMmolMol: 45,
        alteredRbcTurnover: 'no'
      },
      note: {
        clinicalNotes: 'Normal annual HbA1c.'
      }
    }
  },
  {
    name: 'diabetes-58',
    description: 'IFCC 58 mmol/mol -> 7.5% DCCT, eAG 9.3 mmol/L (diabetes range).',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'A1C-8601'
      },
      glycaemia: {
        hba1cIfccMmolMol: 58,
        alteredRbcTurnover: 'no'
      },
      note: {
        clinicalNotes: 'Normal annual HbA1c.'
      }
    }
  },
  {
    name: 'marked-84-rbc-flag',
    description: 'IFCC 84 mmol/mol with pregnancy/haemolysis flag -> urgent review + RBC caveat.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'A1C-8601'
      },
      glycaemia: {
        hba1cIfccMmolMol: 84,
        alteredRbcTurnover: 'yes'
      },
      note: {
        clinicalNotes: 'Normal annual HbA1c.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank HbA1c \u2014 withheld normal clearance.',
    state: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'A1C-8601'
      },
      glycaemia: {
        hba1cIfccMmolMol: null,
        alteredRbcTurnover: ''
      },
      note: {
        clinicalNotes: 'Normal annual HbA1c.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'normal-36': ['normal-glycaemia', 6.1],
  'prediabetes-45': ['non-diabetic-hyperglycaemia', 7.4],
  'diabetes-58': ['diabetes-range', 9.3],
  'marked-84-rbc-flag': ['markedly-elevated-diabetes', 13],
  'incomplete-blank': ['', null]
};

describe('HbA1c (IFCC \u2194 DCCT) & Estimated Average Glucose (eAG) Calculator scoring engine', () => {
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
