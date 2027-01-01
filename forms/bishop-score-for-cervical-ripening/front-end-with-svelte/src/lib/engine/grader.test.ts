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
  bishop: {
    dilation: '',
    effacement: '',
    station: '',
    consistency: '',
    position: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'unfavourable-0',
    description: 'Closed, firm, posterior, high station \u2014 Bishop 0.',
    state: {
      context: {
        clinicianName: 'Midwife S. Reed',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'labour-ward'
      },
      identification: {
        patientIdentifier: 'OBS-2301'
      },
      bishop: {
        dilation: '0',
        effacement: '0',
        station: '0',
        consistency: '0',
        position: '0'
      },
      note: {
        clinicalNotes: '41+3 weeks gestation for induction of labour.'
      }
    }
  },
  {
    name: 'unfavourable-5',
    description: 'All five items rated 1 \u2014 Bishop 5, ripening indicated.',
    state: {
      context: {
        clinicianName: 'Midwife S. Reed',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'labour-ward'
      },
      identification: {
        patientIdentifier: 'OBS-2301'
      },
      bishop: {
        dilation: '1',
        effacement: '1',
        station: '1',
        consistency: '1',
        position: '1'
      },
      note: {
        clinicalNotes: '41+3 weeks gestation for induction of labour.'
      }
    }
  },
  {
    name: 'unfavourable-6',
    description: 'Bishop 6 \u2014 6 or less, ripening indicated.',
    state: {
      context: {
        clinicianName: 'Midwife S. Reed',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'labour-ward'
      },
      identification: {
        patientIdentifier: 'OBS-2301'
      },
      bishop: {
        dilation: '2',
        effacement: '1',
        station: '1',
        consistency: '1',
        position: '1'
      },
      note: {
        clinicalNotes: '41+3 weeks gestation for induction of labour.'
      }
    }
  },
  {
    name: 'favourable-10',
    description: 'All five items rated 2 \u2014 Bishop 10, favourable.',
    state: {
      context: {
        clinicianName: 'Midwife S. Reed',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'labour-ward'
      },
      identification: {
        patientIdentifier: 'OBS-2301'
      },
      bishop: {
        dilation: '2',
        effacement: '2',
        station: '2',
        consistency: '2',
        position: '2'
      },
      note: {
        clinicalNotes: '41+3 weeks gestation for induction of labour.'
      }
    }
  },
  {
    name: 'favourable-13',
    description: 'Maximal Bishop 13 \u2014 highly favourable cervix.',
    state: {
      context: {
        clinicianName: 'Midwife S. Reed',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'labour-ward'
      },
      identification: {
        patientIdentifier: 'OBS-2301'
      },
      bishop: {
        dilation: '3',
        effacement: '3',
        station: '3',
        consistency: '2',
        position: '2'
      },
      note: {
        clinicalNotes: '41+3 weeks gestation for induction of labour.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All five Bishop items blank \u2014 withheld band.',
    state: {
      context: {
        clinicianName: 'Midwife S. Reed',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'labour-ward'
      },
      identification: {
        patientIdentifier: 'OBS-2301'
      },
      bishop: {
        dilation: '',
        effacement: '',
        station: '',
        consistency: '',
        position: ''
      },
      note: {
        clinicalNotes: '41+3 weeks gestation for induction of labour.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'unfavourable-0': ['unfavourable-ripening-needed', 0],
  'unfavourable-5': ['unfavourable-ripening-needed', 5],
  'unfavourable-6': ['unfavourable-ripening-needed', 6],
  'favourable-10': ['favourable-for-induction', 10],
  'favourable-13': ['favourable-for-induction', 13],
  'incomplete-blank': ['', null]
};

describe('Bishop Score for Cervical Ripening scoring engine', () => {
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

describe('NICE NG207 cut at a Bishop score of 6', () => {
  const grade = (dilation: string, effacement: string, station: string) =>
    calculateGrade({
      ...blankState,
      bishop: { dilation, effacement, station, consistency: '1', position: '1' }
    } as never);

  it('treats 6 as unfavourable, needing ripening', () => {
    const result = grade('2', '1', '1');
    expect(result.score).toBe(6);
    expect(result.riskBand).toBe('unfavourable-ripening-needed');
    expect((result.flaggedIssues ?? []).map((f) => f.id)).toEqual(['F-BISHOP-UNFAV-001']);
  });

  it('advises amniotomy and oxytocin at 7', () => {
    const result = grade('2', '2', '1');
    expect(result.score).toBe(7);
    expect(result.riskBand).toBe('intermediate');
    expect(result.recommendedAction).toContain('amniotomy');
    expect(result.flaggedIssues).toEqual([]);
  });

  it('is favourable at 8', () => {
    expect(grade('2', '2', '2').riskBand).toBe('favourable-for-induction');
  });
});
