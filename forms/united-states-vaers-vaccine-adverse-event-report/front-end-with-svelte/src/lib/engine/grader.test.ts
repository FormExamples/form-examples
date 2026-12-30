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
  vaers: {
    lifeThreateningOrDeath: '',
    hospitalizationOrDisability: '',
    erOrDoctorVisit: '',
    vaccineLotRecorded: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'non-serious-0',
    description: 'Expected mild soreness, lot recorded.',
    state: {
      context: {
        clinicianName: 'Pharm D. Chen',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'vaccination-clinic'
      },
      identification: {
        patientIdentifier: 'VAX-6401'
      },
      vaers: {
        lifeThreateningOrDeath: 'no',
        hospitalizationOrDisability: 'no',
        erOrDoctorVisit: 'no',
        vaccineLotRecorded: 'yes'
      },
      note: {
        clinicalNotes: 'Mild deltoid soreness resolving within 24 hours; lot #EL3248.'
      }
    }
  },
  {
    name: 'standard-ed-visit-2',
    description: 'Required ED review for urticaria without anaphylaxis.',
    state: {
      context: {
        clinicianName: 'Pharm D. Chen',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'vaccination-clinic'
      },
      identification: {
        patientIdentifier: 'VAX-6401'
      },
      vaers: {
        lifeThreateningOrDeath: 'no',
        hospitalizationOrDisability: 'no',
        erOrDoctorVisit: 'yes',
        vaccineLotRecorded: 'yes'
      },
      note: {
        clinicalNotes: 'Mild deltoid soreness resolving within 24 hours; lot #EL3248.'
      }
    }
  },
  {
    name: 'urgent-serious-missing-lot-12',
    description:
      'Anaphylaxis + hospitalization + missing lot number -> urgent VAERS + traceability flag.',
    state: {
      context: {
        clinicianName: 'Pharm D. Chen',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'vaccination-clinic'
      },
      identification: {
        patientIdentifier: 'VAX-6401'
      },
      vaers: {
        lifeThreateningOrDeath: 'yes',
        hospitalizationOrDisability: 'yes',
        erOrDoctorVisit: 'yes',
        vaccineLotRecorded: 'no'
      },
      note: {
        clinicalNotes: 'Mild deltoid soreness resolving within 24 hours; lot #EL3248.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank VAERS form \u2014 withheld non-serious clearance.',
    state: {
      context: {
        clinicianName: 'Pharm D. Chen',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'vaccination-clinic'
      },
      identification: {
        patientIdentifier: 'VAX-6401'
      },
      vaers: {
        lifeThreateningOrDeath: '',
        hospitalizationOrDisability: '',
        erOrDoctorVisit: '',
        vaccineLotRecorded: ''
      },
      note: {
        clinicalNotes: 'Mild deltoid soreness resolving within 24 hours; lot #EL3248.'
      }
    }
  }
];

describe('US CDC/FDA VAERS Vaccine Adverse Event Report scoring engine', () => {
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
