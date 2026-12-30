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
  fep: {
    licenceGroup: '',
    seizureHistory: '',
    medicationWithdrawalActive: '',
    structuralBrainLesion: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'meets-group1-0',
    description: 'Group 1 seizure-free >12 months on stable ASM.',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'neurology'
      },
      identification: {
        patientIdentifier: 'DVLA-6601'
      },
      fep: {
        licenceGroup: 'group-1',
        seizureHistory: 'seizure-free-over-12m',
        medicationWithdrawalActive: 'no',
        structuralBrainLesion: 'no'
      },
      note: {
        clinicalNotes: 'Seizure-free 3 years on stable lamotrigine.'
      }
    }
  },
  {
    name: 'temporary-asm-withdrawal-3',
    description: 'Group 1 asleep-only pattern undergoing ASM withdrawal -> temporary cessation.',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'neurology'
      },
      identification: {
        patientIdentifier: 'DVLA-6601'
      },
      fep: {
        licenceGroup: 'group-1',
        seizureHistory: 'asleep-only-pattern-over-1y',
        medicationWithdrawalActive: 'yes',
        structuralBrainLesion: 'no'
      },
      note: {
        clinicalNotes: 'Seizure-free 3 years on stable lamotrigine.'
      }
    }
  },
  {
    name: 'first-seizure-6m-bar-4',
    description: 'Group 1 first unprovoked seizure 2 weeks ago -> MUST NOT DRIVE 6 months.',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'neurology'
      },
      identification: {
        patientIdentifier: 'DVLA-6601'
      },
      fep: {
        licenceGroup: 'group-1',
        seizureHistory: 'first-unprovoked-under-6m',
        medicationWithdrawalActive: 'no',
        structuralBrainLesion: 'no'
      },
      note: {
        clinicalNotes: 'Seizure-free 3 years on stable lamotrigine.'
      }
    }
  },
  {
    name: 'group2-epilepsy-bar-11',
    description:
      'Group 2 driver with established epilepsy, lesion, and ASM change -> MUST NOT DRIVE + Group 2 bar.',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'neurology'
      },
      identification: {
        patientIdentifier: 'DVLA-6601'
      },
      fep: {
        licenceGroup: 'group-2',
        seizureHistory: 'established-epilepsy-seizure-under-12m',
        medicationWithdrawalActive: 'yes',
        structuralBrainLesion: 'yes'
      },
      note: {
        clinicalNotes: 'Seizure-free 3 years on stable lamotrigine.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank FEP1 \u2014 withheld Group 1 clearance.',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'neurology'
      },
      identification: {
        patientIdentifier: 'DVLA-6601'
      },
      fep: {
        licenceGroup: '',
        seizureHistory: '',
        medicationWithdrawalActive: '',
        structuralBrainLesion: ''
      },
      note: {
        clinicalNotes: 'Seizure-free 3 years on stable lamotrigine.'
      }
    }
  }
];

describe('UK DVLA FEP1 Form \u2014 Epilepsy & Seizure Fitness to Drive scoring engine', () => {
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
