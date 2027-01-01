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
  aud: {
    q1Frequency: '',
    q2TypicalUnits: '',
    q3BingeFreq: '',
    q4ImpairedControl: '',
    q5FailedExpectations: '',
    q6MorningDrink: '',
    q7GuiltRemorse: '',
    q8Blackouts: '',
    q9AlcoholInjury: '',
    q10OthersConcerned: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-risk-0',
    description: 'WHO AUDIT 0 \u2014 low-risk drinking.',
    state: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'ALC-4701'
      },
      aud: {
        q1Frequency: '0',
        q2TypicalUnits: '0',
        q3BingeFreq: '0',
        q4ImpairedControl: '0',
        q5FailedExpectations: '0',
        q6MorningDrink: '0',
        q7GuiltRemorse: '0',
        q8Blackouts: '0',
        q9AlcoholInjury: '0',
        q10OthersConcerned: '0'
      },
      note: {
        clinicalNotes: 'Abstinent / low-risk.'
      }
    }
  },
  {
    name: 'increasing-risk-12',
    description: 'WHO AUDIT 12 \u2014 increasing risk / hazardous.',
    state: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'ALC-4701'
      },
      aud: {
        q1Frequency: '1',
        q2TypicalUnits: '1',
        q3BingeFreq: '1',
        q4ImpairedControl: '1',
        q5FailedExpectations: '1',
        q6MorningDrink: '1',
        q7GuiltRemorse: '1',
        q8Blackouts: '1',
        q9AlcoholInjury: '2',
        q10OthersConcerned: '2'
      },
      note: {
        clinicalNotes: 'Abstinent / low-risk.'
      }
    }
  },
  {
    name: 'higher-risk-16',
    description: 'WHO AUDIT 16 \u2014 higher-risk / harmful with dependence items >=4.',
    state: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'ALC-4701'
      },
      aud: {
        q1Frequency: '2',
        q2TypicalUnits: '2',
        q3BingeFreq: '2',
        q4ImpairedControl: '2',
        q5FailedExpectations: '2',
        q6MorningDrink: '2',
        q7GuiltRemorse: '2',
        q8Blackouts: '2',
        q9AlcoholInjury: '0',
        q10OthersConcerned: '0'
      },
      note: {
        clinicalNotes: 'Abstinent / low-risk.'
      }
    }
  },
  {
    name: 'dependence-28',
    description: 'WHO AUDIT 28 \u2014 possible alcohol dependence.',
    state: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'ALC-4701'
      },
      aud: {
        q1Frequency: '3',
        q2TypicalUnits: '3',
        q3BingeFreq: '3',
        q4ImpairedControl: '3',
        q5FailedExpectations: '3',
        q6MorningDrink: '3',
        q7GuiltRemorse: '3',
        q8Blackouts: '3',
        q9AlcoholInjury: '2',
        q10OthersConcerned: '2'
      },
      note: {
        clinicalNotes: 'Abstinent / low-risk.'
      }
    }
  },
  {
    name: 'severe-dependence-40',
    description: 'WHO AUDIT 40 \u2014 maximum score.',
    state: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'ALC-4701'
      },
      aud: {
        q1Frequency: '4',
        q2TypicalUnits: '4',
        q3BingeFreq: '4',
        q4ImpairedControl: '4',
        q5FailedExpectations: '4',
        q6MorningDrink: '4',
        q7GuiltRemorse: '4',
        q8Blackouts: '4',
        q9AlcoholInjury: '4',
        q10OthersConcerned: '4'
      },
      note: {
        clinicalNotes: 'Abstinent / low-risk.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank AUDIT \u2014 withheld low-risk clearance.',
    state: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'ALC-4701'
      },
      aud: {
        q1Frequency: '',
        q2TypicalUnits: '',
        q3BingeFreq: '',
        q4ImpairedControl: '',
        q5FailedExpectations: '',
        q6MorningDrink: '',
        q7GuiltRemorse: '',
        q8Blackouts: '',
        q9AlcoholInjury: '',
        q10OthersConcerned: ''
      },
      note: {
        clinicalNotes: 'Abstinent / low-risk.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-risk-0': ['low-risk-drinking', 0],
  'increasing-risk-12': ['higher-risk-harmful', 12],
  'higher-risk-16': ['possible-alcohol-dependence', 16],
  'dependence-28': ['possible-alcohol-dependence', 28],
  'severe-dependence-40': ['possible-alcohol-dependence', 40],
  'incomplete-blank': ['', null]
};

describe('WHO AUDIT — Alcohol Use Disorders Identification Test scoring engine', () => {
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

describe('dependence and injury items', () => {
  const grade = (answers: Record<string, string>) =>
    calculateGrade({
      ...blankState,
      aud: {
        q1Frequency: '0',
        q2TypicalUnits: '0',
        q3BingeFreq: '0',
        q4ImpairedControl: '0',
        q5FailedExpectations: '0',
        q6MorningDrink: '0',
        q7GuiltRemorse: '0',
        q8Blackouts: '0',
        q9AlcoholInjury: '0',
        q10OthersConcerned: '0',
        ...answers
      }
    } as never);
  const flagIds = (r: ReturnType<typeof calculateGrade>) =>
    (r.flaggedIssues ?? []).map((f) => f.id);

  it('does not call a weekly morning drink low risk', () => {
    const result = grade({ q1Frequency: '1', q6MorningDrink: '3' });
    expect(result.score).toBe(4);
    expect(result.riskBand).toBe('increasing-risk-hazardous');
    expect(flagIds(result)).toEqual(['F-AUD-DEP-001']);
  });

  it('goes up one level for 2 on items 4 to 6, without the dependence flag', () => {
    const result = grade({ q1Frequency: '2', q4ImpairedControl: '1', q5FailedExpectations: '1' });
    expect(result.riskBand).toBe('increasing-risk-hazardous');
    expect(flagIds(result)).toEqual([]);
  });

  it('stays low risk for 1 on items 4 to 6', () => {
    const result = grade({ q1Frequency: '2', q4ImpairedControl: '1' });
    expect(result.riskBand).toBe('low-risk-drinking');
  });

  it('goes up one level for an injury in the last year', () => {
    const result = grade({ q1Frequency: '1', q9AlcoholInjury: '4' });
    expect(result.score).toBe(5);
    expect(result.riskBand).toBe('increasing-risk-hazardous');
  });

  it('raises a daily morning drink at a total of 10 to higher risk', () => {
    const result = grade({ q1Frequency: '4', q2TypicalUnits: '2', q6MorningDrink: '4' });
    expect(result.score).toBe(10);
    expect(result.riskBand).toBe('higher-risk-harmful');
    expect(flagIds(result)).toEqual(['F-AUD-DEP-001']);
  });
});
