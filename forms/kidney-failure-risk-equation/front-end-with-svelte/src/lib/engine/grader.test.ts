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
    ageYears: null,
    sex: '',
    egfrMlMin: null,
    uacrMgMmol: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-risk-ckd3a',
    description: '72F, eGFR 52, uACR 2.0 \u2014 low 5-year risk (<1%).',
    state: {
      context: {
        clinicianName: 'Dr V. Shah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'CKD-3101'
      },
      labs: {
        ageYears: 72,
        sex: 'female',
        egfrMlMin: 52,
        uacrMgMmol: 2.0
      },
      note: {
        clinicalNotes: 'Stable CKD G3aA1.'
      }
    }
  },
  {
    name: 'low-risk-egfr-over-60-caveat',
    description: '55M, eGFR 68, uACR 5.0 \u2014 outside validated eGFR <60 caveat flag.',
    state: {
      context: {
        clinicianName: 'Dr V. Shah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'CKD-3101'
      },
      labs: {
        ageYears: 55,
        sex: 'male',
        egfrMlMin: 68,
        uacrMgMmol: 5.0
      },
      note: {
        clinicalNotes: 'Stable CKD G3aA1.'
      }
    }
  },
  {
    name: 'moderate-risk-ckd3b',
    description: '65M, eGFR 40, uACR 12.0 \u2014 moderate 5-year risk (3\u20134.9%).',
    state: {
      context: {
        clinicianName: 'Dr V. Shah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'CKD-3101'
      },
      labs: {
        ageYears: 65,
        sex: 'male',
        egfrMlMin: 40,
        uacrMgMmol: 12.0
      },
      note: {
        clinicalNotes: 'Stable CKD G3aA1.'
      }
    }
  },
  {
    name: 'high-risk-krt-planning',
    description:
      '58M, eGFR 18, uACR 120.0 \u2014 high 5-year and >=20% 2-year risk triggering nephrology and KRT planning.',
    state: {
      context: {
        clinicianName: 'Dr V. Shah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'CKD-3101'
      },
      labs: {
        ageYears: 58,
        sex: 'male',
        egfrMlMin: 18,
        uacrMgMmol: 120.0
      },
      note: {
        clinicalNotes: 'Stable CKD G3aA1.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Unanswered KFRE inputs \u2014 withheld calculation and band.',
    state: {
      context: {
        clinicianName: 'Dr V. Shah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'CKD-3101'
      },
      labs: {
        ageYears: null,
        sex: '',
        egfrMlMin: null,
        uacrMgMmol: null
      },
      note: {
        clinicalNotes: 'Stable CKD G3aA1.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-risk-ckd3a': ['low-risk', 0.3],
  'low-risk-egfr-over-60-caveat': ['low-risk', 0.2],
  'moderate-risk-ckd3b': ['moderate-risk', 4.2],
  'high-risk-krt-planning': ['high-risk', 80.7],
  'incomplete-blank': ['', null]
};

describe('Kidney Failure Risk Equation (KFRE 4-Variable) scoring engine', () => {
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
