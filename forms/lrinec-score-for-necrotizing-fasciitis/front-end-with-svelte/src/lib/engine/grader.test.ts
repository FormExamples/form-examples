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
  lab: {
    crpLevel: '',
    wbcLevel: '',
    hbLevel: '',
    sodiumLevel: '',
    creatinineLevel: '',
    glucoseLevel: '',
    painOutOfProportion: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-lrinec-zero',
    description: 'LRINEC 0 with no clinical red flags.',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T16:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'SUR-4201'
      },
      lab: {
        crpLevel: 'under-150',
        wbcLevel: 'under-15',
        hbLevel: 'over-13-5',
        sodiumLevel: '135-or-more',
        creatinineLevel: '141-or-less',
        glucoseLevel: '10-or-less',
        painOutOfProportion: 'no'
      },
      note: {
        clinicalNotes: 'Uncomplicated cellulitis; marked border for serial monitoring.'
      }
    }
  },
  {
    name: 'intermediate-lrinec-6',
    description: 'LRINEC 6 (CRP>=150, WBC 15-25, Hb 11-13.5).',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T16:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'SUR-4201'
      },
      lab: {
        crpLevel: '150-or-more',
        wbcLevel: '15-to-25',
        hbLevel: '11-to-13-5',
        sodiumLevel: '135-or-more',
        creatinineLevel: '141-or-less',
        glucoseLevel: '10-or-less',
        painOutOfProportion: 'no'
      },
      note: {
        clinicalNotes: 'Uncomplicated cellulitis; marked border for serial monitoring.'
      }
    }
  },
  {
    name: 'high-lrinec-13-red-flag',
    description: 'LRINEC 13 + clinical pain out of proportion \u2014 emergency debridement.',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T16:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'SUR-4201'
      },
      lab: {
        crpLevel: '150-or-more',
        wbcLevel: 'over-25',
        hbLevel: 'under-11',
        sodiumLevel: 'under-135',
        creatinineLevel: 'over-141',
        glucoseLevel: 'over-10',
        painOutOfProportion: 'yes'
      },
      note: {
        clinicalNotes: 'Uncomplicated cellulitis; marked border for serial monitoring.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank LRINEC labs \u2014 withheld low-LRINEC band.',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T16:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'SUR-4201'
      },
      lab: {
        crpLevel: '',
        wbcLevel: '',
        hbLevel: '',
        sodiumLevel: '',
        creatinineLevel: '',
        glucoseLevel: '',
        painOutOfProportion: ''
      },
      note: {
        clinicalNotes: 'Uncomplicated cellulitis; marked border for serial monitoring.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-lrinec-zero': ['low-lrinec-does-not-exclude', 0],
  'intermediate-lrinec-6': ['intermediate-risk-surgical-review', 6],
  'high-lrinec-13-red-flag': ['high-risk-urgent-debridement', 13],
  'incomplete-blank': ['', null]
};

describe('LRINEC Score for Necrotizing Fasciitis scoring engine', () => {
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
