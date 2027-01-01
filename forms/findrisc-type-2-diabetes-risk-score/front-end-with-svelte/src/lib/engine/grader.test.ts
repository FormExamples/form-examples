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
  findrisc: {
    ageBand: '',
    bmiBand: '',
    waistBand: '',
    dailyActivity30Min: '',
    dailyFruitVeg: '',
    antihypertensiveMeds: '',
    historyHighGlucose: '',
    familyHistoryDiabetes: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-risk-0',
    description: 'Young active adult with healthy BMI/waist and no history \u2014 FINDRISC 0.',
    state: {
      context: {
        clinicianName: 'Nurse A. Brooks',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'DM-3201'
      },
      findrisc: {
        ageBand: 'under-45',
        bmiBand: 'under-25',
        waistBand: 'low',
        dailyActivity30Min: 'yes',
        dailyFruitVeg: 'every-day',
        antihypertensiveMeds: 'no',
        historyHighGlucose: 'no',
        familyHistoryDiabetes: 'no'
      },
      note: {
        clinicalNotes: 'Routine prevention screen.'
      }
    }
  },
  {
    name: 'slightly-elevated-9',
    description:
      'Age 45\u201354 (+2), BMI 25\u201330 (+1), moderate waist (+3), 2nd-degree FHx (+3) \u2014 FINDRISC 9.',
    state: {
      context: {
        clinicianName: 'Nurse A. Brooks',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'DM-3201'
      },
      findrisc: {
        ageBand: '45-54',
        bmiBand: '25-30',
        waistBand: 'moderate',
        dailyActivity30Min: 'yes',
        dailyFruitVeg: 'every-day',
        antihypertensiveMeds: 'no',
        historyHighGlucose: 'no',
        familyHistoryDiabetes: 'second-degree'
      },
      note: {
        clinicalNotes: 'Routine prevention screen.'
      }
    }
  },
  {
    name: 'moderate-12',
    description:
      'Age 55\u201364 (+3), BMI 25\u201330 (+1), moderate waist (+3), inactive (+2), BP meds (+2), low veg (+1) \u2014 FINDRISC 12.',
    state: {
      context: {
        clinicianName: 'Nurse A. Brooks',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'DM-3201'
      },
      findrisc: {
        ageBand: '55-64',
        bmiBand: '25-30',
        waistBand: 'moderate',
        dailyActivity30Min: 'no',
        dailyFruitVeg: 'not-every-day',
        antihypertensiveMeds: 'yes',
        historyHighGlucose: 'no',
        familyHistoryDiabetes: 'no'
      },
      note: {
        clinicalNotes: 'Routine prevention screen.'
      }
    }
  },
  {
    name: 'high-16',
    description:
      'Age >64 (+4), BMI >30 (+3), high waist (+4), prior high glucose (+5) \u2014 FINDRISC 16.',
    state: {
      context: {
        clinicianName: 'Nurse A. Brooks',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'DM-3201'
      },
      findrisc: {
        ageBand: 'over-64',
        bmiBand: 'over-30',
        waistBand: 'high',
        dailyActivity30Min: 'yes',
        dailyFruitVeg: 'every-day',
        antihypertensiveMeds: 'no',
        historyHighGlucose: 'yes',
        familyHistoryDiabetes: 'no'
      },
      note: {
        clinicalNotes: 'Routine prevention screen.'
      }
    }
  },
  {
    name: 'very-high-26',
    description: 'All highest FINDRISC risk factors \u2014 FINDRISC 26.',
    state: {
      context: {
        clinicianName: 'Nurse A. Brooks',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'DM-3201'
      },
      findrisc: {
        ageBand: 'over-64',
        bmiBand: 'over-30',
        waistBand: 'high',
        dailyActivity30Min: 'no',
        dailyFruitVeg: 'not-every-day',
        antihypertensiveMeds: 'yes',
        historyHighGlucose: 'yes',
        familyHistoryDiabetes: 'first-degree'
      },
      note: {
        clinicalNotes: 'Routine prevention screen.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All 8 FINDRISC items unanswered \u2014 withheld band.',
    state: {
      context: {
        clinicianName: 'Nurse A. Brooks',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'DM-3201'
      },
      findrisc: {
        ageBand: '',
        bmiBand: '',
        waistBand: '',
        dailyActivity30Min: '',
        dailyFruitVeg: '',
        antihypertensiveMeds: '',
        historyHighGlucose: '',
        familyHistoryDiabetes: ''
      },
      note: {
        clinicalNotes: 'Routine prevention screen.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-risk-0': ['low-risk', 0],
  'slightly-elevated-9': ['slightly-elevated', 9],
  'moderate-12': ['moderate-risk', 12],
  'high-16': ['high-risk', 16],
  'very-high-26': ['very-high-risk', 26],
  'incomplete-blank': ['', null]
};

describe('FINDRISC Type 2 Diabetes Risk Score scoring engine', () => {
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
