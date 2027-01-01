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
  noids: {
    diseaseUrgency: '',
    highRiskSetting: '',
    isolationImplemented: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'not-notifiable-0',
    description: 'Non-notifiable viral URTI.',
    state: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NOI-6701'
      },
      noids: {
        diseaseUrgency: 'not-notifiable',
        highRiskSetting: 'no',
        isolationImplemented: 'yes'
      },
      note: {
        clinicalNotes: 'Uncomplicated viral upper respiratory tract infection.'
      }
    }
  },
  {
    name: 'routine-3-day-2',
    description: 'Suspected scarlet fever isolated -> 3-day written NOIDS.',
    state: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NOI-6701'
      },
      noids: {
        diseaseUrgency: 'routine-3-day',
        highRiskSetting: 'no',
        isolationImplemented: 'yes'
      },
      note: {
        clinicalNotes: 'Uncomplicated viral upper respiratory tract infection.'
      }
    }
  },
  {
    name: 'urgent-measles-unisolated-9',
    description:
      'Suspected measles in nursery child not yet isolated -> URGENT HPT phone call + isolation alert.',
    state: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NOI-6701'
      },
      noids: {
        diseaseUrgency: 'urgent-phone',
        highRiskSetting: 'yes',
        isolationImplemented: 'no'
      },
      note: {
        clinicalNotes: 'Uncomplicated viral upper respiratory tract infection.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank NOIDS \u2014 withheld non-notifiable clearance.',
    state: {
      context: {
        clinicianName: 'Dr S. Kaur',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:30',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NOI-6701'
      },
      noids: {
        diseaseUrgency: '',
        highRiskSetting: '',
        isolationImplemented: ''
      },
      note: {
        clinicalNotes: 'Uncomplicated viral upper respiratory tract infection.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'not-notifiable-0': ['not-statutorily-notifiable', 0],
  'routine-3-day-2': ['written-notification-within-3-days', 2],
  'urgent-measles-unisolated-9': ['urgent-telephone-ukhsa-now', 9],
  'incomplete-blank': ['', null]
};

describe('UK Notifiable Infectious Disease Report (UKHSA NOIDS) scoring engine', () => {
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

describe('audit 2026-12-31 cases', () => {
  const cases = [
    {
      name: 'not-notifiable-high-risk-setting',
      state: {
        context: {
          clinicianName: 'Dr S. Kaur',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T15:30',
          careSetting: 'primary-care'
        },
        identification: {
          patientIdentifier: 'NOI-6701'
        },
        noids: {
          diseaseUrgency: 'not-notifiable',
          highRiskSetting: 'yes',
          isolationImplemented: 'no'
        },
        note: {
          clinicalNotes: 'Uncomplicated viral upper respiratory tract infection.'
        }
      },
      expect: {
        riskBand: 'not-statutorily-notifiable',
        score: 4
      },
      flags: [],
      noflags: []
    },
    {
      name: 'disease-unanswered',
      state: {
        context: {
          clinicianName: 'Dr S. Kaur',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T15:30',
          careSetting: 'primary-care'
        },
        identification: {
          patientIdentifier: 'NOI-6701'
        },
        noids: {
          diseaseUrgency: '',
          highRiskSetting: 'yes',
          isolationImplemented: 'yes'
        },
        note: {
          clinicalNotes: 'Uncomplicated viral upper respiratory tract infection.'
        }
      },
      expect: {
        riskBand: ''
      },
      flags: ['F-INCOMPLETE-001'],
      noflags: []
    }
  ];

  it.each(cases)('$name', ({ state, expect: wanted, flags, noflags }) => {
    const result = calculateGrade(state as never) as unknown as Record<string, unknown>;
    const raised = (result.flaggedIssues ?? result.flags ?? []) as {
      id?: string;
      flagId?: string;
    }[];
    const ids = raised.map((f) => f.id ?? f.flagId);
    expect(result).toMatchObject(wanted);
    for (const id of flags) expect(ids).toContain(id);
    for (const id of noflags) expect(ids).not.toContain(id);
  });
});
