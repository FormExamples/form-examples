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
  who5: {
    cheerfulGoodSpirits: '',
    calmRelaxed: '',
    activeVigorous: '',
    wokeFreshRested: '',
    dailyLifeInteresting: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'good-100',
    description: 'All items 5 \u2014 WHO-5 100%.',
    state: {
      context: {
        clinicianName: 'Dr L. Young',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-3401'
      },
      who5: {
        cheerfulGoodSpirits: '5',
        calmRelaxed: '5',
        activeVigorous: '5',
        wokeFreshRested: '5',
        dailyLifeInteresting: '5'
      },
      note: {
        clinicalNotes: 'Positive mood and energy.'
      }
    }
  },
  {
    name: 'good-80',
    description: 'All items 4 \u2014 WHO-5 80%.',
    state: {
      context: {
        clinicianName: 'Dr L. Young',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-3401'
      },
      who5: {
        cheerfulGoodSpirits: '4',
        calmRelaxed: '4',
        activeVigorous: '4',
        wokeFreshRested: '4',
        dailyLifeInteresting: '4'
      },
      note: {
        clinicalNotes: 'Positive mood and energy.'
      }
    }
  },
  {
    name: 'good-60',
    description: 'All items 3 \u2014 WHO-5 60%.',
    state: {
      context: {
        clinicianName: 'Dr L. Young',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-3401'
      },
      who5: {
        cheerfulGoodSpirits: '3',
        calmRelaxed: '3',
        activeVigorous: '3',
        wokeFreshRested: '3',
        dailyLifeInteresting: '3'
      },
      note: {
        clinicalNotes: 'Positive mood and energy.'
      }
    }
  },
  {
    name: 'reduced-40',
    description: 'All items 2 \u2014 WHO-5 40% (reduced wellbeing).',
    state: {
      context: {
        clinicianName: 'Dr L. Young',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-3401'
      },
      who5: {
        cheerfulGoodSpirits: '2',
        calmRelaxed: '2',
        activeVigorous: '2',
        wokeFreshRested: '2',
        dailyLifeInteresting: '2'
      },
      note: {
        clinicalNotes: 'Positive mood and energy.'
      }
    }
  },
  {
    name: 'likely-depression-20',
    description: 'All items 1 \u2014 WHO-5 20% (positive depression screen).',
    state: {
      context: {
        clinicianName: 'Dr L. Young',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-3401'
      },
      who5: {
        cheerfulGoodSpirits: '1',
        calmRelaxed: '1',
        activeVigorous: '1',
        wokeFreshRested: '1',
        dailyLifeInteresting: '1'
      },
      note: {
        clinicalNotes: 'Positive mood and energy.'
      }
    }
  },
  {
    name: 'likely-depression-0',
    description: 'All items 0 \u2014 WHO-5 0%.',
    state: {
      context: {
        clinicianName: 'Dr L. Young',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-3401'
      },
      who5: {
        cheerfulGoodSpirits: '0',
        calmRelaxed: '0',
        activeVigorous: '0',
        wokeFreshRested: '0',
        dailyLifeInteresting: '0'
      },
      note: {
        clinicalNotes: 'Positive mood and energy.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All 5 items blank \u2014 withheld score and band.',
    state: {
      context: {
        clinicianName: 'Dr L. Young',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'MH-3401'
      },
      who5: {
        cheerfulGoodSpirits: '',
        calmRelaxed: '',
        activeVigorous: '',
        wokeFreshRested: '',
        dailyLifeInteresting: ''
      },
      note: {
        clinicalNotes: 'Positive mood and energy.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'good-100': ['good-wellbeing', 100],
  'good-80': ['good-wellbeing', 80],
  'good-60': ['good-wellbeing', 60],
  'reduced-40': ['reduced-wellbeing-screen', 40],
  'likely-depression-20': ['likely-depression-screen', 20],
  'likely-depression-0': ['likely-depression-screen', 0],
  'incomplete-blank': ['', null]
};

describe('WHO-5 Well-Being Index scoring engine', () => {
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
