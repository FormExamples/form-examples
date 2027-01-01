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
  tdm: {
    measuredPhenytoinMgL: null,
    serumAlbuminGL: null,
    crclUnder10: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'therapeutic-hypoalbumin',
    description: 'Measured 10 mg/L, albumin 28 g/L -> corrected 15.2 mg/L (therapeutic).',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'TDM-9501'
      },
      tdm: {
        measuredPhenytoinMgL: 10.0,
        serumAlbuminGL: 28,
        crclUnder10: 'no'
      },
      note: {
        clinicalNotes: 'Hypoalbuminaemic ICU trough phenytoin check.'
      }
    }
  },
  {
    name: 'subtherapeutic-6-7',
    description: 'Measured 6 mg/L, albumin 40 g/L -> corrected 6.7 mg/L.',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'TDM-9501'
      },
      tdm: {
        measuredPhenytoinMgL: 6.0,
        serumAlbuminGL: 40,
        crclUnder10: 'no'
      },
      note: {
        clinicalNotes: 'Hypoalbuminaemic ICU trough phenytoin check.'
      }
    }
  },
  {
    name: 'toxic-esrd-33-3',
    description:
      'Measured 12 mg/L, albumin 26 g/L, CrCl < 10 -> corrected 33.3 mg/L (toxic + free-level alert).',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'TDM-9501'
      },
      tdm: {
        measuredPhenytoinMgL: 12.0,
        serumAlbuminGL: 26,
        crclUnder10: 'yes'
      },
      note: {
        clinicalNotes: 'Hypoalbuminaemic ICU trough phenytoin check.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank TDM inputs \u2014 withheld therapeutic clearance.',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'TDM-9501'
      },
      tdm: {
        measuredPhenytoinMgL: null,
        serumAlbuminGL: null,
        crclUnder10: ''
      },
      note: {
        clinicalNotes: 'Hypoalbuminaemic ICU trough phenytoin check.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'therapeutic-hypoalbumin': ['therapeutic-phenytoin', 15.2],
  'subtherapeutic-6-7': ['subtherapeutic-phenytoin', 6.7],
  'toxic-esrd-33-3': ['toxic-phenytoin', 33.3],
  'incomplete-blank': ['', null]
};

describe('Corrected Phenytoin Calculator (Winter-Tozer / Sheiner-Tozer) scoring engine', () => {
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
      name: 'phenytoin-just-above-20',
      state: {
        context: {
          clinicianName: 'Pharm R. Patel',
          clinicianRole: 'other',
          assessedAt: '2026-08-22T12:30',
          careSetting: 'pharmacy'
        },
        identification: {
          patientIdentifier: 'TDM-9501'
        },
        tdm: {
          measuredPhenytoinMgL: 13.226,
          serumAlbuminGL: 28,
          crclUnder10: 'no'
        },
        note: {
          clinicalNotes: 'Hypoalbuminaemic ICU trough phenytoin check.'
        }
      },
      expect: {
        riskBand: 'toxic-phenytoin',
        score: 20.04
      },
      flags: [],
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
