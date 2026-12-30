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
  bp: {
    day2Sbp: null,
    day2Dbp: null,
    day3Sbp: null,
    day3Dbp: null,
    day4Sbp: null,
    day4Dbp: null,
    day5Sbp: null,
    day5Dbp: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'normotensive',
    description: 'HBPM average 124/76 -> normotensive.',
    state: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'HBP-1101'
      },
      bp: {
        day2Sbp: 124,
        day2Dbp: 76,
        day3Sbp: 126,
        day3Dbp: 78,
        day4Sbp: 122,
        day4Dbp: 76,
        day5Sbp: 124,
        day5Dbp: 74
      },
      note: {
        clinicalNotes: 'Validated upper-arm cuff; Day 1 excluded per NICE NG136.'
      }
    }
  },
  {
    name: 'stage-1',
    description: 'HBPM average 142/88 -> Stage 1 hypertension.',
    state: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'HBP-1101'
      },
      bp: {
        day2Sbp: 144,
        day2Dbp: 88,
        day3Sbp: 140,
        day3Dbp: 86,
        day4Sbp: 142,
        day4Dbp: 90,
        day5Sbp: 142,
        day5Dbp: 88
      },
      note: {
        clinicalNotes: 'Validated upper-arm cuff; Day 1 excluded per NICE NG136.'
      }
    }
  },
  {
    name: 'stage-2',
    description: 'HBPM average 158/98 -> Stage 2 hypertension.',
    state: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'HBP-1101'
      },
      bp: {
        day2Sbp: 160,
        day2Dbp: 98,
        day3Sbp: 156,
        day3Dbp: 96,
        day4Sbp: 158,
        day4Dbp: 100,
        day5Sbp: 158,
        day5Dbp: 98
      },
      note: {
        clinicalNotes: 'Validated upper-arm cuff; Day 1 excluded per NICE NG136.'
      }
    }
  },
  {
    name: 'severe-crisis',
    description: 'HBPM average 184/116 -> Severe hypertension same-day alert.',
    state: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'HBP-1101'
      },
      bp: {
        day2Sbp: 186,
        day2Dbp: 116,
        day3Sbp: 182,
        day3Dbp: 114,
        day4Sbp: 184,
        day4Dbp: 118,
        day5Sbp: 184,
        day5Dbp: 116
      },
      note: {
        clinicalNotes: 'Validated upper-arm cuff; Day 1 excluded per NICE NG136.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank HBPM diary \u2014 withheld normotensive clearance.',
    state: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'HBP-1101'
      },
      bp: {
        day2Sbp: null,
        day2Dbp: null,
        day3Sbp: null,
        day3Dbp: null,
        day4Sbp: null,
        day4Dbp: null,
        day5Sbp: null,
        day5Dbp: null
      },
      note: {
        clinicalNotes: 'Validated upper-arm cuff; Day 1 excluded per NICE NG136.'
      }
    }
  }
];

describe('Home Blood Pressure Monitoring (HBPM) Average Calculator (NICE NG136) scoring engine', () => {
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
