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
  sb: {
    snoring: '',
    tired: '',
    observedApnoea: '',
    bloodPressure: '',
    bmiOver35: '',
    ageOver50: '',
    neckOver40: '',
    maleGender: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-risk-zero',
    description: 'STOP-BANG 0 \u2014 low risk of OSA.',
    state: {
      context: {
        clinicianName: 'Dr R. Lin',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'OSA-3301'
      },
      sb: {
        snoring: 'no',
        tired: 'no',
        observedApnoea: 'no',
        bloodPressure: 'no',
        bmiOver35: 'no',
        ageOver50: 'no',
        neckOver40: 'no',
        maleGender: 'no'
      },
      note: {
        clinicalNotes: 'No OSA symptoms.'
      }
    }
  },
  {
    name: 'two-stop-items-and-male',
    description: 'STOP-Bang 3 (snoring, tired, male): high risk by the two-step rule.',
    state: {
      context: {
        clinicianName: 'Dr R. Lin',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'OSA-3301'
      },
      sb: {
        snoring: 'yes',
        tired: 'yes',
        observedApnoea: 'no',
        bloodPressure: 'no',
        bmiOver35: 'no',
        ageOver50: 'no',
        neckOver40: 'no',
        maleGender: 'yes'
      },
      note: {
        clinicalNotes: 'No OSA symptoms.'
      }
    }
  },
  {
    name: 'high-risk-all-eight',
    description: 'STOP-BANG 8 \u2014 high risk of severe OSA.',
    state: {
      context: {
        clinicianName: 'Dr R. Lin',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'OSA-3301'
      },
      sb: {
        snoring: 'yes',
        tired: 'yes',
        observedApnoea: 'yes',
        bloodPressure: 'yes',
        bmiOver35: 'yes',
        ageOver50: 'yes',
        neckOver40: 'yes',
        maleGender: 'yes'
      },
      note: {
        clinicalNotes: 'No OSA symptoms.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All items blank \u2014 withheld low-risk clearance.',
    state: {
      context: {
        clinicianName: 'Dr R. Lin',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'OSA-3301'
      },
      sb: {
        snoring: '',
        tired: '',
        observedApnoea: '',
        bloodPressure: '',
        bmiOver35: '',
        ageOver50: '',
        neckOver40: '',
        maleGender: ''
      },
      note: {
        clinicalNotes: 'No OSA symptoms.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-risk-zero': ['low-risk-osa', 0],
  'two-stop-items-and-male': ['high-risk-osa', 3],
  'high-risk-all-eight': ['high-risk-osa', 8],
  'incomplete-blank': ['', null]
};

describe('STOP-BANG Sleep Apnoea Screening Questionnaire scoring engine', () => {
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
      name: 'two-stop-items-male',
      state: {
        context: {
          clinicianName: 'Dr R. Lin',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T10:30',
          careSetting: 'pre-op-clinic'
        },
        identification: {
          patientIdentifier: 'OSA-3301'
        },
        sb: {
          snoring: 'yes',
          tired: 'yes',
          observedApnoea: 'no',
          bloodPressure: 'no',
          bmiOver35: 'no',
          ageOver50: 'no',
          neckOver40: 'no',
          maleGender: 'yes'
        },
        note: {
          clinicalNotes: 'No OSA symptoms.'
        }
      },
      expect: {
        riskBand: 'high-risk-osa',
        score: 3
      },
      flags: ['F-SB-CHUNG-001'],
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
