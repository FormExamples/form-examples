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
  fp: {
    feverPast24h: '',
    purulence: '',
    attendRapidly: '',
    inflamedTonsils: '',
    noCoughOrCoryza: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-score-0',
    description: 'FeverPAIN 0 \u2014 viral symptoms, no antibiotic.',
    state: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T09:30',
        careSetting: 'community-pharmacy'
      },
      identification: {
        patientIdentifier: 'ENT-4101'
      },
      fp: {
        feverPast24h: 'no',
        purulence: 'no',
        attendRapidly: 'no',
        inflamedTonsils: 'no',
        noCoughOrCoryza: 'no'
      },
      note: {
        clinicalNotes: 'Mild viral sore throat with coryza.'
      }
    }
  },
  {
    name: 'intermediate-score-3',
    description: 'FeverPAIN 3 \u2014 fever, rapid attendance, no cough -> back-up prescription.',
    state: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T09:30',
        careSetting: 'community-pharmacy'
      },
      identification: {
        patientIdentifier: 'ENT-4101'
      },
      fp: {
        feverPast24h: 'yes',
        purulence: 'no',
        attendRapidly: 'yes',
        inflamedTonsils: 'no',
        noCoughOrCoryza: 'yes'
      },
      note: {
        clinicalNotes: 'Mild viral sore throat with coryza.'
      }
    }
  },
  {
    name: 'high-score-5',
    description: 'FeverPAIN 5 \u2014 all 5 features present.',
    state: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T09:30',
        careSetting: 'community-pharmacy'
      },
      identification: {
        patientIdentifier: 'ENT-4101'
      },
      fp: {
        feverPast24h: 'yes',
        purulence: 'yes',
        attendRapidly: 'yes',
        inflamedTonsils: 'yes',
        noCoughOrCoryza: 'yes'
      },
      note: {
        clinicalNotes: 'Mild viral sore throat with coryza.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank FeverPAIN criteria \u2014 withheld no-antibiotic band.',
    state: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T09:30',
        careSetting: 'community-pharmacy'
      },
      identification: {
        patientIdentifier: 'ENT-4101'
      },
      fp: {
        feverPast24h: '',
        purulence: '',
        attendRapidly: '',
        inflamedTonsils: '',
        noCoughOrCoryza: ''
      },
      note: {
        clinicalNotes: 'Mild viral sore throat with coryza.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-score-0': ['low-likelihood-no-antibiotic', 0],
  'intermediate-score-3': ['intermediate-backup-antibiotic', 3],
  'high-score-5': ['high-likelihood-immediate-or-backup-abx', 5],
  'incomplete-blank': ['', null]
};

describe('FeverPAIN Score for Acute Sore Throat scoring engine', () => {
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
