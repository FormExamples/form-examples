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
  rcri: {
    highRiskSurgery: '',
    ischaemicHeartDisease: '',
    heartFailure: '',
    cerebrovascularDisease: '',
    insulinTherapy: '',
    creatinineOver2: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'class-i-zero',
    description: 'RCRI 0 \u2014 low perioperative MACE risk.',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'PRE-3201'
      },
      rcri: {
        highRiskSurgery: 'no',
        ischaemicHeartDisease: 'no',
        heartFailure: 'no',
        cerebrovascularDisease: 'no',
        insulinTherapy: 'no',
        creatinineOver2: 'no'
      },
      note: {
        clinicalNotes: 'Elective inguinal hernia repair.'
      }
    }
  },
  {
    name: 'class-ii-one',
    description: 'RCRI 1 \u2014 intraperitoneal surgery only.',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'PRE-3201'
      },
      rcri: {
        highRiskSurgery: 'yes',
        ischaemicHeartDisease: 'no',
        heartFailure: 'no',
        cerebrovascularDisease: 'no',
        insulinTherapy: 'no',
        creatinineOver2: 'no'
      },
      note: {
        clinicalNotes: 'Elective inguinal hernia repair.'
      }
    }
  },
  {
    name: 'class-iii-two',
    description: 'RCRI 2 \u2014 high-risk surgery + IHD (troponin surveillance).',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'PRE-3201'
      },
      rcri: {
        highRiskSurgery: 'yes',
        ischaemicHeartDisease: 'yes',
        heartFailure: 'no',
        cerebrovascularDisease: 'no',
        insulinTherapy: 'no',
        creatinineOver2: 'no'
      },
      note: {
        clinicalNotes: 'Elective inguinal hernia repair.'
      }
    }
  },
  {
    name: 'class-iv-all-six',
    description: 'RCRI 6 \u2014 all predictors present.',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'PRE-3201'
      },
      rcri: {
        highRiskSurgery: 'yes',
        ischaemicHeartDisease: 'yes',
        heartFailure: 'yes',
        cerebrovascularDisease: 'yes',
        insulinTherapy: 'yes',
        creatinineOver2: 'yes'
      },
      note: {
        clinicalNotes: 'Elective inguinal hernia repair.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All RCRI fields blank \u2014 withheld low-risk clearance.',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'PRE-3201'
      },
      rcri: {
        highRiskSurgery: '',
        ischaemicHeartDisease: '',
        heartFailure: '',
        cerebrovascularDisease: '',
        insulinTherapy: '',
        creatinineOver2: ''
      },
      note: {
        clinicalNotes: 'Elective inguinal hernia repair.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'class-i-zero': ['class-i-low-risk', 0],
  'class-ii-one': ['class-ii-moderate-risk', 1],
  'class-iii-two': ['class-iii-elevated-risk', 2],
  'class-iv-all-six': ['class-iv-high-risk', 6],
  'incomplete-blank': ['', null]
};

describe('Revised Cardiac Risk Index (Lee RCRI) scoring engine', () => {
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
