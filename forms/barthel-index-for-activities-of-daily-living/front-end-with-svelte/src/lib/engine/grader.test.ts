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
  adl: {
    feeding: '',
    bathing: '',
    grooming: '',
    dressing: '',
    bowels: '',
    bladder: '',
    toiletUse: '',
    transfers: '',
    mobility: '',
    stairs: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'independent-100',
    description: 'Fully independent across all 10 ADL domains \u2014 Barthel 100.',
    state: {
      context: {
        clinicianName: 'OT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'geriatric-ward'
      },
      identification: {
        patientIdentifier: 'GER-2101'
      },
      adl: {
        feeding: '10',
        bathing: '5',
        grooming: '5',
        dressing: '10',
        bowels: '10',
        bladder: '10',
        toiletUse: '10',
        transfers: '15',
        mobility: '15',
        stairs: '10'
      },
      note: {
        clinicalNotes: 'Fully independent in personal ADLs.'
      }
    }
  },
  {
    name: 'moderate-65',
    description: 'Needs partial help with dressing, transfers, mobility, stairs \u2014 Barthel 65.',
    state: {
      context: {
        clinicianName: 'OT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'geriatric-ward'
      },
      identification: {
        patientIdentifier: 'GER-2101'
      },
      adl: {
        feeding: '5',
        bathing: '5',
        grooming: '5',
        dressing: '5',
        bowels: '5',
        bladder: '5',
        toiletUse: '5',
        transfers: '10',
        mobility: '10',
        stairs: '5'
      },
      note: {
        clinicalNotes: 'Fully independent in personal ADLs.'
      }
    }
  },
  {
    name: 'severe-50',
    description: 'Needs substantial help across all 10 ADL domains (5 pts each) \u2014 Barthel 50.',
    state: {
      context: {
        clinicianName: 'OT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'geriatric-ward'
      },
      identification: {
        patientIdentifier: 'GER-2101'
      },
      adl: {
        feeding: '5',
        bathing: '5',
        grooming: '5',
        dressing: '5',
        bowels: '5',
        bladder: '5',
        toiletUse: '5',
        transfers: '5',
        mobility: '5',
        stairs: '5'
      },
      note: {
        clinicalNotes: 'Fully independent in personal ADLs.'
      }
    }
  },
  {
    name: 'total-dependency-0',
    description: 'Totally dependent with incontinence \u2014 Barthel 0.',
    state: {
      context: {
        clinicianName: 'OT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'geriatric-ward'
      },
      identification: {
        patientIdentifier: 'GER-2101'
      },
      adl: {
        feeding: '0',
        bathing: '0',
        grooming: '0',
        dressing: '0',
        bowels: '0',
        bladder: '0',
        toiletUse: '0',
        transfers: '0',
        mobility: '0',
        stairs: '0'
      },
      note: {
        clinicalNotes: 'Fully independent in personal ADLs.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All 10 ADL items blank \u2014 withheld score and band.',
    state: {
      context: {
        clinicianName: 'OT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'geriatric-ward'
      },
      identification: {
        patientIdentifier: 'GER-2101'
      },
      adl: {
        feeding: '',
        bathing: '',
        grooming: '',
        dressing: '',
        bowels: '',
        bladder: '',
        toiletUse: '',
        transfers: '',
        mobility: '',
        stairs: ''
      },
      note: {
        clinicalNotes: 'Fully independent in personal ADLs.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'independent-100': ['slight-or-independent', 100],
  'moderate-65': ['severe-dependency', 60],
  'severe-50': ['severe-dependency', 50],
  'total-dependency-0': ['total-dependency', 0],
  'incomplete-blank': ['', null]
};

describe('Barthel Index for Activities of Daily Living scoring engine', () => {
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
