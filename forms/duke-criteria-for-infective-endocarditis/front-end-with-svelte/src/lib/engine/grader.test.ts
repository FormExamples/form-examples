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
  criteria: {
    pathologicCriteria: '',
    majorMicrobiology: '',
    majorImagingOrSurgical: '',
    minorPredisposition: '',
    minorFever: '',
    minorVascular: '',
    minorImmunologic: '',
    minorMicrobiology: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'not-meeting-zero',
    description: 'Zero criteria met \u2014 does not meet IE criteria.',
    state: {
      context: {
        clinicianName: 'Dr T. Sato',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'infectious-diseases'
      },
      identification: {
        patientIdentifier: 'INF-4401'
      },
      criteria: {
        pathologicCriteria: 'no',
        majorMicrobiology: 'no',
        majorImagingOrSurgical: 'no',
        minorPredisposition: 'no',
        minorFever: 'no',
        minorVascular: 'no',
        minorImmunologic: 'no',
        minorMicrobiology: 'no'
      },
      note: {
        clinicalNotes: 'Negative blood cultures and normal TTE.'
      }
    }
  },
  {
    name: 'possible-prosthetic',
    description:
      '1 Major microbiology + 1 Minor predisposition (prosthetic valve) -> Possible IE + TOE/PET alert.',
    state: {
      context: {
        clinicianName: 'Dr T. Sato',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'infectious-diseases'
      },
      identification: {
        patientIdentifier: 'INF-4401'
      },
      criteria: {
        pathologicCriteria: 'no',
        majorMicrobiology: 'yes',
        majorImagingOrSurgical: 'no',
        minorPredisposition: 'yes',
        minorFever: 'no',
        minorVascular: 'no',
        minorImmunologic: 'no',
        minorMicrobiology: 'no'
      },
      note: {
        clinicalNotes: 'Negative blood cultures and normal TTE.'
      }
    }
  },
  {
    name: 'definite-all-criteria',
    description: 'Pathologic + 2 Major + 5 Minor -> Definite IE + MDT & prosthetic imaging flags.',
    state: {
      context: {
        clinicianName: 'Dr T. Sato',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'infectious-diseases'
      },
      identification: {
        patientIdentifier: 'INF-4401'
      },
      criteria: {
        pathologicCriteria: 'yes',
        majorMicrobiology: 'yes',
        majorImagingOrSurgical: 'yes',
        minorPredisposition: 'yes',
        minorFever: 'yes',
        minorVascular: 'yes',
        minorImmunologic: 'yes',
        minorMicrobiology: 'yes'
      },
      note: {
        clinicalNotes: 'Negative blood cultures and normal TTE.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All criteria blank \u2014 withheld rejection clearance.',
    state: {
      context: {
        clinicianName: 'Dr T. Sato',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'infectious-diseases'
      },
      identification: {
        patientIdentifier: 'INF-4401'
      },
      criteria: {
        pathologicCriteria: '',
        majorMicrobiology: '',
        majorImagingOrSurgical: '',
        minorPredisposition: '',
        minorFever: '',
        minorVascular: '',
        minorImmunologic: '',
        minorMicrobiology: ''
      },
      note: {
        clinicalNotes: 'Negative blood cultures and normal TTE.'
      }
    }
  }
];

describe('2023 Duke-ISCVID Criteria for Infective Endocarditis scoring engine', () => {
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
