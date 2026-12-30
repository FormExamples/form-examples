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
  preterm: {
    chronologicalAgeWeeks: null,
    gestationAtBirthWeeks: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'term-infant',
    description: '20w chronological, born 39w -> 20w (no adjustment).',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'neonatal-follow-up'
      },
      identification: {
        patientIdentifier: 'PRE-1001'
      },
      preterm: {
        chronologicalAgeWeeks: 20,
        gestationAtBirthWeeks: 39
      },
      note: {
        clinicalNotes: 'Born at 39 weeks term.'
      }
    }
  },
  {
    name: 'late-preterm-34w',
    description: '20w chronological, born 34w -> 14w corrected (immunization flag).',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'neonatal-follow-up'
      },
      identification: {
        patientIdentifier: 'PRE-1001'
      },
      preterm: {
        chronologicalAgeWeeks: 20,
        gestationAtBirthWeeks: 34
      },
      note: {
        clinicalNotes: 'Born at 39 weeks term.'
      }
    }
  },
  {
    name: 'very-preterm-28w',
    description: '20w chronological, born 28w -> 8w corrected (adjust to 2 years).',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'neonatal-follow-up'
      },
      identification: {
        patientIdentifier: 'PRE-1001'
      },
      preterm: {
        chronologicalAgeWeeks: 20,
        gestationAtBirthWeeks: 28
      },
      note: {
        clinicalNotes: 'Born at 39 weeks term.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank preterm inputs \u2014 withheld age calculation.',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'neonatal-follow-up'
      },
      identification: {
        patientIdentifier: 'PRE-1001'
      },
      preterm: {
        chronologicalAgeWeeks: null,
        gestationAtBirthWeeks: null
      },
      note: {
        clinicalNotes: 'Born at 39 weeks term.'
      }
    }
  }
];

describe('Preterm Infant Corrected Gestational Age Calculator scoring engine', () => {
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
