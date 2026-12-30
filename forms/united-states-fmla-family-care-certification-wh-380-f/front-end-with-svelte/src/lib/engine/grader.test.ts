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
  fmla: {
    qualifyingFamilyRelationship: '',
    seriousHealthCondition: '',
    careNeededFromEmployee: '',
    leaveSchedule: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'certified-continuous',
    description: 'Qualifying family member, SHC, care needed, continuous leave.',
    state: {
      context: {
        clinicianName: 'Dr R. Miller, MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'FML-6301'
      },
      fmla: {
        qualifyingFamilyRelationship: 'yes',
        seriousHealthCondition: 'yes',
        careNeededFromEmployee: 'yes',
        leaveSchedule: 'continuous'
      },
      note: {
        clinicalNotes: 'Post-surgical inpatient recovery requiring 4 weeks family assistance.'
      }
    }
  },
  {
    name: 'certified-intermittent',
    description: 'Qualifying family member needing intermittent chemotherapy transport.',
    state: {
      context: {
        clinicianName: 'Dr R. Miller, MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'FML-6301'
      },
      fmla: {
        qualifyingFamilyRelationship: 'yes',
        seriousHealthCondition: 'yes',
        careNeededFromEmployee: 'yes',
        leaveSchedule: 'intermittent-or-reduced'
      },
      note: {
        clinicalNotes: 'Post-surgical inpatient recovery requiring 4 weeks family assistance.'
      }
    }
  },
  {
    name: 'clarification-needed',
    description: 'Serious health condition met but care need from employee not established.',
    state: {
      context: {
        clinicianName: 'Dr R. Miller, MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'FML-6301'
      },
      fmla: {
        qualifyingFamilyRelationship: 'yes',
        seriousHealthCondition: 'yes',
        careNeededFromEmployee: 'no',
        leaveSchedule: 'none-needed'
      },
      note: {
        clinicalNotes: 'Post-surgical inpatient recovery requiring 4 weeks family assistance.'
      }
    }
  },
  {
    name: 'not-meeting-criteria',
    description: 'Does not meet WH-380-F criteria.',
    state: {
      context: {
        clinicianName: 'Dr R. Miller, MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'FML-6301'
      },
      fmla: {
        qualifyingFamilyRelationship: 'no',
        seriousHealthCondition: 'no',
        careNeededFromEmployee: 'no',
        leaveSchedule: 'none-needed'
      },
      note: {
        clinicalNotes: 'Post-surgical inpatient recovery requiring 4 weeks family assistance.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank WH-380-F \u2014 withheld certification.',
    state: {
      context: {
        clinicianName: 'Dr R. Miller, MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'FML-6301'
      },
      fmla: {
        qualifyingFamilyRelationship: '',
        seriousHealthCondition: '',
        careNeededFromEmployee: '',
        leaveSchedule: ''
      },
      note: {
        clinicalNotes: 'Post-surgical inpatient recovery requiring 4 weeks family assistance.'
      }
    }
  }
];

describe('US FMLA Medical Certification \u2014 Family Member (Form WH-380-F) scoring engine', () => {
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
